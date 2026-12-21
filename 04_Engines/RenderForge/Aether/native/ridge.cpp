// Deterministic rotated ridged multifractal, all computation in one batch.
double hash(double x,double z){
    unsigned n = unsigned(int(x))*1597334677u ^ unsigned(int(z))*3812015801u;
    n=(n^(n>>16))*2246822519u;
    return double(n^(n>>13)) /2147483648.-1.;
}
double mix(double a,double b,double t){return a+(b-a)*t;}
double smooth(double x){return x*x*(3.-2.*x);}
double noise(double x,double z){
    auto a=__builtin_floor(x),b=__builtin_floor(z),u=smooth(x-a),v=smooth(z-b);
    return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),v);
}
double ridge(double x,double z){
    auto v=0.,amp=.54;
    for(int j=0;j<8;j++){
        auto h=1.-__builtin_fabs(noise(x,z));
        v+=h*h*amp;
        amp*=.54;
        auto k=1.68*x+1.23*z+8.;
        z=1.68*z-1.23*x+19.;
        x=k;
    }
    return v;
}
double clamp(double t){return t<0?0:t>1?1:t;}
double terrain(double x,double z){
    auto r=__builtin_sqrt(x*x+z*z);
    if(r<28.){
        auto d=__builtin_sqrt(x*x+1.15*(z+2)*(z+2));
        auto cut=d-7.9+noise(x*.26,z*.26)*1.6;
        return mix(-.46-smooth(clamp(cut/11.))*(53.-ridge(x*.47,z*.47)*19.),-45.,smooth(clamp((r-21.)/7.)));
    }
    auto q=ridge(7.18+x*.011+noise(z*.021,x*.021)*.27,14.33+z*.011);
    return mix(-45.,(q-.48)*155.+.045*r,smooth(clamp((r-30.)/90.)));
}
static float data[3*200000];
extern "C" float* buffer(){return data;}
extern "C" void generate(int n){
    for(int i=0;i<n;i++)data[i*3+1]=terrain(data[i*3],data[i*3+2]);
}
