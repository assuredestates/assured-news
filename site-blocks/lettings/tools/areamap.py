# Makes areamap.json. Input: uk-ceremonial-counties.geojson from github.com/evansd/uk-ceremonial-counties (ONS / OS open data).
import json,math,shapely
from shapely.geometry import shape,Point,MultiPolygon
from shapely import ops
C=["Staffordshire","West Midlands","Warwickshire","Worcestershire","Shropshire"]
g={f['properties']['county']:shape(f['geometry']) for f in json.load(open('/tmp/uk-ceremonial-counties.geojson'))['features']}
k=math.cos(math.radians(52.6))
P=[shapely.make_valid(ops.transform(lambda x,y,z=None:(x*k,-y),g[c])) for c in C]
P=[shapely.set_precision(p,1e-5) for p in P]
S=shapely.coverage_simplify(P,0.012)
b=MultiPolygon([q for p in S for q in getattr(p,'geoms',[p])]).bounds
W=600;sc=(W-24)/(b[2]-b[0]);X=lambda x:round((x-b[0])*sc+12,1);Y=lambda y:round((y-b[1])*sc+12,1)
H=round((b[3]-b[1])*sc+24)
def d(p):
    o=''
    for q in sorted(getattr(p,'geoms',[p]),key=lambda q:-q.area):
        if q.geom_type!='Polygon' or q.area*sc*sc<40:continue
        for r in [q.exterior]+[i for i in q.interiors if shapely.Polygon(i).area*sc*sc>40]:
            o+='M'+' '.join(f'{X(x)},{Y(y)}' for x,y in list(r.coords)[:-1])+'Z'
    return o
# name, county, lat, lon, label: anchor (e/w/n/s) with "m" also on phones, "" = dot only
T=[("Stoke-on-Trent",0,53.003,-2.179,"em"),("Newcastle-under-Lyme",0,53.011,-2.228,"w"),("Stafford",0,52.806,-2.117,"em"),("Lichfield",0,52.682,-1.827,"nm"),("Tamworth",0,52.634,-1.691,"e"),("Burton upon Trent",0,52.803,-1.643,"e"),("Cannock",0,52.691,-2.030,"w"),("Leek",0,53.106,-2.024,"e"),("Stone",0,52.903,-2.146,"e"),("Rugeley",0,52.760,-1.936,"e"),("Uttoxeter",0,52.898,-1.865,"e"),
("Birmingham",1,52.480,-1.898,"em"),("Sutton Coldfield",1,52.563,-1.824,"e"),("Solihull",1,52.412,-1.778,"s"),("Coventry",1,52.408,-1.510,"sm"),("Wolverhampton",1,52.587,-2.128,"w"),("Walsall",1,52.586,-1.982,"n"),("Dudley",1,52.512,-2.081,"w"),("West Bromwich",1,52.519,-1.995,"e"),("Stourbridge",1,52.457,-2.148,"w"),("Halesowen",1,52.449,-2.051,"s"),
("Warwick",2,52.282,-1.585,"w"),("Leamington Spa",2,52.292,-1.536,"nm"),("Rugby",2,52.371,-1.265,"n"),("Nuneaton",2,52.523,-1.468,"wm"),("Stratford-upon-Avon",2,52.193,-1.708,"sm"),("Kenilworth",2,52.349,-1.582,"n"),("Bedworth",2,52.479,-1.469,"w"),
("Worcester",3,52.193,-2.220,"em"),("Kidderminster",3,52.388,-2.249,"em"),("Redditch",3,52.306,-1.945,"e"),("Bromsgrove",3,52.335,-2.059,"w"),("Malvern",3,52.112,-2.325,"n"),("Evesham",3,52.092,-1.947,"wm"),("Droitwich Spa",3,52.267,-2.153,"w"),
("Shrewsbury",4,52.707,-2.754,"sm"),("Telford",4,52.678,-2.445,"nm"),("Oswestry",4,52.860,-3.054,"em"),("Bridgnorth",4,52.535,-2.419,"w"),("Ludlow",4,52.368,-2.718,"em"),("Market Drayton",4,52.905,-2.485,"w"),("Whitchurch",4,52.969,-2.682,"w")]
out=[]
for n,c,la,lo,l in T:
    p=Point(lo*k,-la); 
    if not S[c].buffer(.003).contains(p): print('OUTSIDE',n)
    out.append([n,c,X(p.x),Y(p.y),l])
s=[d(p) for p in S];print(W,H,[len(x) for x in s])
json.dump({"w":W,"h":H,"counties":C,"paths":s,"mid":[[330,175],[375,312],[492,452],[325,452],[140,290]],"towns":out},open('areamap.json','w'),ensure_ascii=False,separators=(',',':'))
