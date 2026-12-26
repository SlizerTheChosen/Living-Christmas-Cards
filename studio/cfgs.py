import json
C={'mrsclaus':dict(z0=[440,430,600,620],slope=.42,zmin=-130,zmax=90,zs=.6,close=61,flat=[[[[215,770],[805,770],[825,1024],[195,1024]],62]]),
'blitzen':dict(z0=[430,700,600,860],slope=.42,zmin=-130,zmax=110,synth=dict(h=80,r=80,b=45,bumps=[[512,520,75,85,75],[512,420,90,120,25],[512,840,170,130,20],[270,150,90,190,-30],[770,170,90,190,-30],[340,380,70,60,-25],[710,380,70,60,-25]])),
'snowman':dict(z0=[400,640,520,860],slope=.42,zmin=-120,zmax=90,close=41),
'elf':dict(z0=[430,560,600,860],slope=.40,zmin=-120,zmax=90,close=81,zs=.8,flat=[[[[330,620],[700,620],[730,1024],[320,1024]],8]],fb=26),
'ginger':dict(z0=[420,520,600,680],slope=.40,zmin=-60,zmax=50)}
B=dict(slope=.40,zmin=-125,zmax=88,close=61,zs=.8)
for n,z in dict(holle=[430,400,600,560],yulecat=[430,520,600,760],matchgirl=[430,560,600,800],befana=[430,440,600,640],yulelad=[430,520,600,680],scrooge=[430,460,600,760],marley=[430,480,600,700],past=[430,420,600,640],present=[430,480,600,680],yettocome=[430,460,600,800],snowqueen=[430,520,600,800],nutcracker=[400,620,620,860],mouseking=[440,700,600,860],mari=[430,680,600,900],gryla=[430,560,620,760]).items(): C[n]=dict(B,z0=z)
for k,v in C.items(): v.update(worlds=['bg.png'],fine=.05);json.dump(v,open(k+'/cfg.json','w'))
