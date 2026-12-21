# Builds build/units.json for YeniLand from the developer's price list (Drive: English/Price List, Russian/Прайс-лист).
# Statuses: green = available, red = sold on the price-list site plan. Pins: positions on img/splan-yl.jpg (1492x754 px).
import json,os
here=os.path.dirname(os.path.abspath(__file__))
T={'s':dict(rooms='1+0',floor='Студия-пентхаус · 2-й этаж и сад на крыше',net=40,ter=15,roof=40,gar=0,park=12,dep=0,total=107,price=240414),
   'o':dict(rooms='1+1',floor='Квартира с садом · 1-й этаж',net=54,ter=10,roof=0,gar=7,park=12,dep=0,total=83,price=312556),
   'd2':dict(rooms='2+1',floor='Дуплекс-вилла · 2 этажа и сад на крыше',net=82,ter=25,roof=41,gar=5,park=12,dep=3,total=168,price=426723),
   'd3':dict(rooms='3+1',floor='Дуплекс-вилла · 2 этажа и сад на крыше',net=138,ter=45,roof=69,gar=10,park=12,dep=3,total=277,price=644644)}
TY={'A':'s','B':'o','C':'d2','D':'d3'}
FREE='A2 A3 A7 A8 A9 A10 A11 B1 B2 B3 B7 B8 B9 B10 B11 B13 B14 B15 C1 C2 C4 C5 D2'.split()
# pin centres in % of the cropped site plan (from the price-list PDF labels)
P={'A1':(9.3,58.0),'A2':(8.8,66.4),'A3':(8.2,75.4),'A4':(19.9,75.5),'A5':(28.0,74.8),'A6':(35.6,74.3),'A7':(43.8,73.9),'A8':(44.3,63.4),'A9':(44.0,54.3),'A10':(85.0,42.5),'A11':(92.3,42.1),'A12':(88.9,32.5),'A13':(87.7,24.8),'A14':(85.3,11.4),'A15':(78.4,11.6),'B1':(12.8,58.4),'B2':(11.8,66.4),'B3':(11.3,75.2),'B4':(19.8,81.4),'B5':(28.1,80.5),'B6':(35.6,80.0),'B7':(43.8,79.6),'B8':(47.6,63.2),'B9':(47.1,53.9),'B10':(85.1,48.2),'B11':(92.6,47.9),'B12':(85.6,32.7),'B13':(84.4,25.4),'B14':(85.9,16.6),'B15':(78.8,16.6),'C1':(57.0,47.3),'C2':(62.6,47.0),'C3':(68.2,46.6),'C4':(73.7,46.2),'C5':(78.8,45.9),'C6':(73.7,17.3),'C7':(69.0,17.7),'C8':(64.6,17.9),'C9':(59.4,18.0),'C10':(54.7,18.2),'D1':(13.8,41.2),'D2':(13.2,49.5)}
W,H=1492,754
order=lambda k:(k[0],int(k[1:]))
units=[];pins={}
for k in sorted(P,key=order):
    t=TY[k[0]]
    units.append(dict(id=k,label=k,blk=k,t=t,**T[t],st='a' if k in FREE else 's',upd='2026-12-20'))
    pins[k]=[round(P[k][0]/100*W),round(P[k][1]/100*H)]
json.dump({'yl':units},open(os.path.join(here,'units.json'),'w'),ensure_ascii=False,indent=1)
json.dump(pins,open(os.path.join(here,'pins.json'),'w'))
print(len(units),sum(u['st']=='a' for u in units))
