#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
using std::clamp;
using std::vector;

constexpr double pi = 3.14159265359;
constexpr int angles = 768, samples = 12288;
float rays[samples][angles];

void trace(int index) {
    const double step = 3*pi/angles;
    double inverse = 0, speed = 1.0/(sqrt(27.) * index * 5. / samples);
    for (int angle=0; angle<angles; ++angle) {
        rays[index][angle] = inverse;
        speed += step * inverse * (3*inverse-1);
        inverse += step * speed;
        if(inverse < 0 || inverse > .5) break;
    }
}

double hash(int horizontal, int vertical) {
    unsigned seed = unsigned(horizontal)*0xa511e9b3u ^ unsigned(vertical)*0x63d83595u;
    seed = ((seed>>16)^seed)*0x7feb352du;
    seed = ((seed>>15)^seed)*0x846ca68bu;
    return double(seed ^ (seed>>16)) / 2147483648. - 1.;
}
double smooth(double value) {
    value = clamp(value,0.,1.);
    return value*value*(3-2*value);
}
double mix(double first, double second, double fraction) {
    return first+(second-first)*fraction;
}
double noise(double horizontal, double vertical) {
    int left=floor(horizontal), top=floor(vertical);
    double shift=smooth(horizontal-left);
    return mix(mix(hash(left,top),hash(left+1,top),shift),
               mix(hash(left,top+1),hash(left+1,top+1),shift),smooth(vertical-top));
}
double turbulence(double radial, double turn) {
    double sum=0, gain=.51;
    for(int layer=0;layer<6;layer++) {
        sum+=gain*noise(radial,turn);
        radial*=2.04;
        turn*=2.23;
        gain*=.79;
    }
    return sum;
}
double density(double offset, double azimuth) {
    double coarse=turbulence(offset*9+azimuth*.55,azimuth*1.7);
    double filaments=turbulence(offset*78+azimuth*.9+coarse*1.5,azimuth*3.3);
    return exp(.88*coarse+1.15*filaments);
}
double radiance(double horizontal,double vertical,double elevation) {
    double radius=hypot(horizontal,vertical);
    double impact=radius*samples/5;
    int index=int(impact);
    if(index<1||index>=samples-1) return 0;
    double start=atan2(tan(elevation),-vertical/radius);
    double intensity=0;
    for(int pass=0;pass<3;pass++) {
        double theta=start+pi*pass;
        double sample=theta*angles/(pi*3);
        int angle=int(sample);
        if(angle>=angles-1) break;
        if(!rays[index][angle+1] || !rays[index+1][angle+1]) continue;
        auto at=[&](int row){return mix(rays[row][angle],rays[row][angle+1],sample-angle);};
        double inverse=mix(at(index),at(index+1),impact-index);
        if(inverse<=.009 || inverse>.213) continue;
        double distance=1/inverse;
        double offset=log(distance/5);
        double azimuth=atan2(sin(theta)*horizontal/radius,cos(theta)/cos(elevation));
        double seam=smooth((abs(azimuth)-2.7)/.45);
        double plasma=mix(density(offset,azimuth),density(offset,azimuth-copysign(2*pi,azimuth)),seam*.5);
        double inner=smooth((distance-4.85)/1.55);
        double doppler=pow(1-.32*horizontal/radius*sqrt(inverse*5),3);
        double light=inner*plasma*doppler*exp(-offset*3.1)*3.75;
        intensity+=light*(pass==0?1:pass==1?.57:.36);
    }
    double ring=(radius-1)*360;
    return intensity+2.65*exp(-ring*ring)*(.9-.45*horizontal/radius);
}

struct Layer {
    int width,height;
    vector<float> values;
    Layer(int wide,int high):width(wide),height(high),values(wide*high){}
    float& at(int column,int row) {
        return values[clamp(row,0,height-1)*width+clamp(column,0,width-1)];
    }
    double read(double horizontal, double vertical) {
        int left=floor(horizontal),top=floor(vertical);
        return mix(mix(at(left,top),at(left+1,top),horizontal-left),
                   mix(at(left,top+1),at(left+1,top+1),horizontal-left),vertical-top);
    }
};
int main(int argc,char** argv) {
    int width=argc>1?atoi(argv[1]):2560;
    int height=width*3/4;
    double elevation=(argc>2?atof(argv[2]):8.)*pi/180;
    for(int index=1; index<samples; index++) trace(index);
    vector<Layer> layers;
    layers.emplace_back(width,height);
    #pragma omp parallel for
    for(int row=0;row<height;row++) for(int column=0;column<width;column++) {
        double sum=0;
        for(int sub=0;sub<4;sub++) {
            double horizontal=(column+.25+.5*(sub%2)-width*.5)*7.6/width;
            double vertical=(height*.5-row-.25-.5*(sub/2))*7.6/width;
            sum+=radiance(horizontal,vertical,elevation);
        }
        layers[0].at(column,row)=sum/4;
    }
    for(int level=1;level<=8;level++) {
        layers.emplace_back(width>>level,height>>level);
        auto& last=layers[level-1];
        auto& next=layers[level];
        for(int row=0;row<next.height;row++) for(int column=0;column<next.width;column++) {
            float total=0;
            for(int down=-1;down<3;down++) for(int right=-1;right<3;right++)
                total+=last.at(2*column+right,2*row+down)*(right==0||right==1?3:1)*(down==0||down==1?3:1);
            next.at(column,row)=total/64;
        }
    }
    printf("P6\n%d %d\n255\n",width,height);
    double weights[]={.98,.075,.06,.065,.067,.08,.10,.14,.14};
    for(int row=0;row<height;row++) for(int column=0;column<width;column++) {
        double bloom=0;
        for(int level=1;level<=8;level++)
            bloom+=weights[level]*layers[level].read((column+.5)/(1<<level)-.5,(row+.5)/(1<<level)-.5);
        double light=layers[0].at(column,row);
        double grain=hash(column,row)*2.5;
        double radius=hypot(column-width*.5,row-height*.5)*7.6/width;
        bloom*=.055+.945*smooth((radius-.62)/.56);
        for(double scale:{1.57,.94,.58}) {
            double value=(light+bloom*pow(scale,1.15))*scale;
            putchar(clamp(int((1-exp(-value))*255+grain),0,255));
        }
    }
}
