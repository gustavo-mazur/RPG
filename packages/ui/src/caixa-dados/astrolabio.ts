/** Interior em coordenadas locais. A projeção acompanha o giro do dado sem precisar
 * ordenar superfícies transparentes quando dois dados se cruzam. */
export const astrolabio=`
  varying vec3 vPonto,vOlhar;
  uniform bool uArcano;
  // Os rosas da gema passam por aqui para chegar à cor da pessoa.
  uniform mat3 uMatiz;
  uniform vec3 uVeu;
  // A cor da pessoa nas arestas e na beira. Com força zero, o dado é o original.
  uniform vec3 uCorDaPessoa;
  uniform float uForca;
  vec3 daPessoa(vec3 cor,float ganho){return mix(cor,uCorDaPessoa*dot(cor,vec3(.3,.45,.25))*ganho,uForca);}
  varying vec3 vInicio,vFim;
  varying float vFaixa;

  // Dois fios alternam qual passa por cima em cada cruzamento.
  vec3 tranca(vec3 prata,float luz){
    vec3 eixo=vFim-vInicio;
    float comprimento=length(eixo);
    float t=dot(vPonto-vInicio,eixo)/max(.001,comprimento*comprimento);
    float fase=t*6.283185*max(1.,floor(comprimento*3.+.5));
    float onda=.54*sin(fase),cima=cos(fase);
    float a=abs(vFaixa-onda),b=abs(vFaixa+onda);
    float fio=cima>0.?a:b;
    float outro=cima>0.?b:a;
    float aa=clamp(.5*fwidth(vFaixa),.04,.46);
    vec3 fundo=vec3(.029,.009,.092);
    vec3 metal=mix(vec3(.21,.13,.39),prata,.65+.35*luz);
    vec3 cor=mix(fundo,metal*.66,1.-smoothstep(.22-aa,.22+aa,outro));
    cor=mix(cor,fundo,1.-smoothstep(.34-aa,.34+aa,fio));
    vec3 reflexo=mix(vec3(.54,.78,1.),vec3(1.,.75,.93),step(0.,cima));
    cor=mix(cor,mix(reflexo,metal,smoothstep(.0,.23,fio)),1.-smoothstep(.23-aa,.23+aa,fio));
    return cor+prata*.52*smoothstep(.72,.98,abs(vFaixa));
  }

  // Estrela lapidada sobre o vértice, contínua entre faces, chanfro e calota.
  vec3 estrela(vec3 cor){
    vec3 a=vPonto-vInicio,b=vPonto-vFim;
    bool perto=dot(a,a)<dot(b,b);
    vec3 z=normalize(perto?vInicio:vFim);
    vec3 x=normalize(cross(z,abs(z.y)>.96?vec3(1,0,0):vec3(0,1,0)));
    vec3 p=perto?a:b;
    vec2 q=vec2(dot(p,x),dot(p,cross(z,x)))/.165;
    vec2 uv=abs(q);
    float reta=max(uv.x,uv.y)+3.4*min(uv.x,uv.y);
    float diagonal=(uv.x+uv.y+3.4*abs(uv.x-uv.y))*.96;
    float d=min(reta,diagonal);
    float aa=clamp(fwidth(d)*.42,.06,.46);
    float brilho=.5+.5*sin(8.*atan(q.y,q.x+.00001));
    vec3 metal=mix(vec3(.28,.14,.39),vec3(1.,.96,.86),brilho);
    metal+=vec3(.5,.78,1.)*exp(-9.*dot(q,q));
    cor=mix(cor,vec3(.04,.008,.09),1.-smoothstep(1.19-aa,1.19+aa,d));
    return mix(cor,metal,1.-smoothstep(1.-aa,1.+aa,d));
  }

  // Elipse projetada de um aro circular. A metade de trás passa por trás da gema.
  void aro(inout vec3 cor,vec3 p,vec3 olho,vec3 eixo,float raio,float gema){
    vec3 n=normalize(eixo);
    vec3 x=cross(olho,n);
    x/=max(.0001,length(x));
    vec2 q=vec2(dot(p,x),dot(p,cross(x,olho)));
    float incl=max(.09,abs(dot(n,olho)));
    q.y/=incl;
    float d=(length(q)-raio)*mix(1.,incl,abs(q.y)/max(.001,length(q)));
    float aa=clamp(fwidth(d),.004,.035);
    float faixa=1.-smoothstep(.05-aa,.05+aa,abs(d));
    float frente=step(q.y*dot(n,olho),0.);
    float a=atan(q.y,q.x+.00001);
    vec3 metal=mix(vec3(.26,.18,.39),vec3(.97,.86,1.),.5+.5*sin(5.*a+65.*d));
    metal+=vec3(.42,.48,.63)*smoothstep(.029,.047,abs(d));
    float pino=length(vec2(sin(a*3.)*.6,d));
    metal=mix(metal,vec3(.32,.9,1.),1.-smoothstep(.019,.041,pino));
    cor=mix(cor,metal*(.42+.58*frente),faixa*mix(1.-gema,1.,frente));
  }

  vec3 resina(float luz,float vence,bool aresta){
    vec3 olho=normalize(vOlhar),n=normalize(vFace);
    // Pequeno desvio da imagem interna em cada face, como numa lâmina de resina.
    vec3 p=vPonto-olho*dot(vPonto,olho);
    p-=.085*(n-olho*dot(n,olho));
    float r=length(p);
    float brilho=pow(1.-clamp(dot(n,olho),0.,1.),3.);
    vec3 cor=mix(vec3(.012,.005,.065),vec3(.014,.018,.125),max(0.,luz));
    cor+=daPessoa(vec3(.23,.02,.46),3.2)*brilho+uMatiz*vec3(.19,.0,.12)*exp(-4.*r);

    // Lapidação em duas coroas, com reflexos que mudam durante o lance.
    vec3 lado=normalize(cross(olho,abs(olho.y)>.98?vec3(1,0,0):vec3(0,1,0)));
    float a=atan(dot(p,cross(olho,lado)),dot(p,lado)+.00001);
    float setor=3.141593/4.;
    float faceta=floor(a/setor);
    float dist=r*cos(mod(a,setor)-setor*.5);
    float gema=1.-smoothstep(.418,.435,dist);
    float luzGema=.5+.5*cos(faceta*2.4+step(.2,dist)*2.+olho.x*3.);
    cor=mix(cor,uMatiz*mix(vec3(.21,.001,.09),vec3(.9,.008,.38),luzGema)+uMatiz*vec3(.5,.15,.23)*smoothstep(.37,.43,dist),gema);
    // Reflexos radiais da gema e poeira luminosa presa na resina.
    float corte=abs(fract(a/setor+dist*2.7)-.5);
    cor+=gema*(uMatiz*vec3(.54,.09,.34))*(1.-smoothstep(.0,.065,corte));
    cor+=uMatiz*vec3(.57,.03,.3)*exp(-19.*abs(dist-.425));
    vec3 celula=vPonto*9.;
    float semente=fract(sin(dot(floor(celula),vec3(11.3,24.7,7.1)))*4781.);
    cor+=vec3(.27,.49,1.)*step(.63,semente)*(1.-smoothstep(.03,.19,length(fract(celula)-.5)));
    aro(cor,p,olho,vec3(.21,1.,.39),.63,gema);
    aro(cor,p,olho,vec3(1.,-.32,.47),.71,gema);
    aro(cor,p,olho,vec3(-.46,.38,1.),.78,gema);

    float foco=uFoco*vence;
    vec3 prata=mix(vec3(.055,.19,.72),vec3(.78,.59,1.),smoothstep(.1,.9,luz));
    if(aresta){
      float reflexo=pow(max(0.,dot(n,normalize(vec3(.3,.8,.4)))),12.);
      cor=daPessoa(tranca(prata,luz),1.9)+reflexo*vec3(.16,.19,.28);
    }
    else{
      // A borda escura acompanha a escala da tela, mesmo na face pequena do d4.
      float numero=texture2D(uGravacao,vUv).g;
      vec2 dx=dFdx(vUv)*1.7,dy=dFdy(vUv)*1.7;
      float borda=max(max(texture2D(uGravacao,vUv+dx).g,texture2D(uGravacao,vUv-dx).g),
                      max(texture2D(uGravacao,vUv+dy).g,texture2D(uGravacao,vUv-dy).g));
      cor+=vec3(.008,.012,.043)*foco;
      float halo=max(max(texture2D(uGravacao,vUv+dx*2.).g,texture2D(uGravacao,vUv-dx*2.).g),
                     max(texture2D(uGravacao,vUv+dy*2.).g,texture2D(uGravacao,vUv-dy*2.).g));
      cor+=vec3(.08,.37,.95)*halo*foco;
      cor=mix(cor,vec3(.008,.002,.025),borda);
      cor*=1.-.48*uFoco*(1.-vence);
      cor=mix(cor,vec3(1.,1.,1.)*(1.-.88*uFoco*(1.-vence)),numero);
    }
    cor=estrela(cor);
    float cinza=dot(cor,vec3(.3,.56,.14));
    return mix(cor,uVeu*(.038+.48*cinza),uApagado);
  }
`
