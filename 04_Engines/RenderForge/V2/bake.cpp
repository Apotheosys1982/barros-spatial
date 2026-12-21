// clang++ -std=c++17 -O3 -ffp-contract=off bake.cpp -o bake
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>
#include <thread>
#include <atomic>
#include <cassert>
using namespace std;
using V=float __attribute__((ext_vector_type(3)));
float dot(V a,V b){V c=a*b;return c.x+c.y+c.z;}
V cross(V a,V b){return a.yzx*b.zxy-a.zxy*b.yzx;}
V unit(V a){return a/sqrtf(dot(a,a));}
V vec(float*p){return V{p[0],p[1],p[2]};}
struct Tri{V a,b,c,n,r,e,mid;};
struct Node{V lo,hi;int l,r,start,end;};
vector<Tri> tri;vector<Node> tree;
int build(int i,int j){
 Node n{};n.lo=1e6f;n.hi=-1e6f;
 for(int k=i;k<j;k++)for(V p:{tri[k].a,tri[k].a+tri[k].b,tri[k].a+tri[k].c})
 for(int a=0;a<3;a++){n.lo[a]=min(n.lo[a],p[a]);n.hi[a]=max(n.hi[a],p[a]);}
 n.lo-=.00001f;n.hi+=.00001f;
 int idx=tree.size();tree.emplace_back();
 if(j-i<=6){n.start=i;n.end=j;}
 else{V d=n.hi-n.lo;int a=d.x>d.y?0:1;if(d.z>d[a])a=2;
 int m=(i+j)/2;nth_element(tri.begin()+i,tri.begin()+m,tri.begin()+j,[a](const Tri&x,const Tri&y){return x.mid[a]<y.mid[a];});
 n.l=build(i,m);n.r=build(m,j);}
 tree[idx]=n;return idx;
}
int hit(V o,V d,float& t,bool shadow=false){
 V inv=1.f/(d+1.e-19f);int stack[64]={},top=1,res=-1;
 while(top){
 const Node& n=tree[stack[--top]];
 V p=(n.lo-o)*inv,q=(n.hi-o)*inv;
 float near=0,far=t;
 for(int i=0;i<3;i++){near=max(near,min(p[i],q[i]));far=min(far,max(p[i],q[i]));}
 if(near>far)continue;
 if(n.l){stack[top++]=n.l;stack[top++]=n.r;continue;}
 for(int j=n.start;j<n.end;j++){
 const auto& f=tri[j];V h=cross(d,f.c);float k=dot(f.b,h);if(fabsf(k)<1e-10f)continue;
 V s=o-f.a;float u=dot(s,h)/k;if(u<0||u>1)continue;
 V b=cross(s,f.b);float v=dot(d,b)/k;if(v<0||v+u>1)continue;
 float r=dot(f.c,b)/k;if(r>.00025f&&r<t){t=r;res=j;if(shadow)return j;}
 }}
 return res;
}
thread_local unsigned seed;
float rnd(){seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;return (seed>>8)*5.96046448e-8f;}
V cosine(V n){
 float u=rnd(),a=6.2831853f*rnd();
 V t=unit(cross(n,fabsf(n.y)>.9f?V{1,0,0}:V{0,1,0}));
 return sqrtf(u)*(cosf(a)*t+sinf(a)*cross(n,t))+sqrtf(1-u)*n;
}
float lights[128][14];int lightCount;
V direct(V p,V n){
 V E={};int k=int(rnd()*(lightCount-1));
 for(int i:{lightCount-1,k}){
 float* l=lights[i];V d=vec(l+1);float t=500,att=1;
 if(l[0]){
 d-=p;t=sqrtf(dot(d,d));if(t>=l[7]||t<.005f)continue;d/=t;
 float r=t/l[7],a=1-r*r*r*r;att=(lightCount-1)*a*a/max(.04f,powf(t,l[8]));
 if(l[0]==2){
 float lo=cosf(l[12]),hi=cosf(l[12]*(1-l[13]));
 float w=clamp((-dot(d,vec(l+9))-lo)/(hi-lo),0.f,1.f);att*=w*w*(3-2*w);
 }}
 float cosN=dot(d,n);
 if(att>0&&cosN>0&&hit(p,d,t,true)<0)E+=vec(l+4)*(cosN*att);
 }
 return E;
}
const int X=36,Y=10,Z=22,probes=X*Y*Z,total=probes*6;
struct Pixel{float sky[3],ao,bounce[3],coverage;};
Pixel out[total];int spp,depth;V low,high,zenith,horizon;
void render(int id,V p,V n,int samples){
 seed=(id+1)*2654435761u;
 V sky={},indirect={};float ao=0;
 for(int i=0;i<samples;i++){
 V o=p+n*.0012f,d=cosine(n),weight={1,1,1};
 for(int j=0;j<=depth;j++){
 float t=600;int k=hit(o,d,t);
 if(!j)ao+=min(t*1.65f,1.f);
 if(k<0){
 V L=zenith+(horizon-zenith)*(1-abs(d.y));
 if(j)indirect+=L*weight;else sky+=L;
 break;}
 if(j==depth)break;
 const Tri& f=tri[k];V normal=dot(f.n,d)>0?-f.n:f.n;
 o+=d*t+normal*.001f;
 if(j==0)sky+=f.e;else indirect+=weight*f.e;weight*=f.r;
 indirect+=weight*direct(o,normal)*.318309886f;
 if(dot(weight,weight)<.00001f)break;
 d=cosine(normal);
 }}
 auto& b=out[id];b.ao=ao/samples;b.coverage=1;
 for(int k=0;k<3;k++){b.sky[k]=sky[k]/samples;b.bounce[k]=indirect[k]/samples;}
}
int main(int argc,char**argv){
 if(argc!=18)return 2;
 for(int j=0;j<3;j++){low[j]=atof(argv[6+j]);high[j]=atof(argv[9+j]);zenith[j]=atof(argv[12+j]);horizon[j]=atof(argv[15+j]);}
 lightCount=atoi(argv[1]);spp=atoi(argv[2]);depth=atoi(argv[3]);int threads=atoi(argv[4]);
 assert(lightCount>1&&lightCount<128&&spp>0&&depth>0&&threads>0);
 FILE*f=fopen("geometry.bin","rb");assert(f);fread(lights,56,lightCount,f);
 assert(lights[lightCount-1][0]==0);
 float a[18];while(fread(a,72,1,f)){
 V p=vec(a),b=vec(a+3)-p,c=vec(a+6)-p,n=cross(b,c);
 if(dot(n,n)>1e-18f)tri.push_back({p,b,c,unit(n),vec(a+12),vec(a+15),p+(b+c)/3.f});
 }
 fclose(f);build(0,tri.size());
 fprintf(stderr,"%zu triangles %zu nodes\n",tri.size(),tree.size());
 atomic<int> next{0};
 auto job=[&](){
 for(;;){int id=next++;if(id>=total)break;
 int i=id%probes,l=id/probes;V n={};n[l/2]=l%2?-1:1;
 V uvw={float(i%X)/(X-1),float((i/X)%Y)/(Y-1),float(i/(X*Y))/(Z-1)};
 V p=low+(high-low)*uvw;
 float t=.48f;hit(p,n,t);
 bool edge=t<.30f;
 render(id,p,n,edge?spp+spp/2:spp);
 out[id].coverage=t; // axis-specific first-hit clearance in metres
 }};
 vector<thread> pool;for(int i=0;i<threads;i++)pool.emplace_back(job);for(auto& t:pool)t.join();
 f=fopen(argv[5],"wb");fwrite(out,sizeof(Pixel),total,f);fclose(f);
}
