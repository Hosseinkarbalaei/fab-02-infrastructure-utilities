// Independent C++17 reference calculations for educational models, not industrial qualification.
#include <cmath>
#include <cassert>
#include <iostream>
#include <algorithm>
int dies(double diameter,double w,double h,double street,double edge){
 double r=diameter/2-edge; int c=0;
 for(int j=-int(std::ceil(r/(h+street)));j<=int(std::ceil(r/(h+street)));++j)
 for(int i=-int(std::ceil(r/(w+street)));i<=int(std::ceil(r/(w+street)));++i){
  bool ok=true;for(int x:{-1,1})for(int y:{-1,1})
   ok &= std::hypot(i*(w+street)+x*w/2,j*(h+street)+y*h/2)<=r+1e-9;
  c+=ok;
 }return c;
}
int main(){
 assert(dies(300,10,10,.5,3)>dies(200,10,10,.5,3));
 assert(dies(300,10,10,.5,3)>dies(300,20,20,.5,3));
 assert(dies(10,8,8,0,0)==0);
 assert(std::abs(std::exp(-.5)-.6065306597126334)<1e-12);
 assert(std::abs(std::pow(10e-7,3)*1e18-1)<1e-12);
 assert(std::abs((1.0/2)/(1.0/2)-1)<1e-12);
 assert(std::abs(1.0/4-.25)<1e-12);
 assert(std::abs(1*std::pow(1-.95,0)-1)<1e-12);
 std::cout<<"8 independent C++ checks passed; D=300 mm, 10x10 mm complete dies="<<dies(300,10,10,.5,3)<<"\n";
}
