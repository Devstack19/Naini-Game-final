import gzip,json,pathlib,struct,math
base=pathlib.Path(__file__).resolve().parents[1]
data=gzip.open(base/'data/N29E079.hgt.gz','rb').read()
def alt(x,z):
 r=round((30-29.37986+z/110850)*3600)
 c=round((79.46407-79+x/97040)*3600)
 return int(struct.unpack_from('>h',data,2*(r*3601+c))[0])-1946
terrain=[[alt(30*i-2850,30*j-3060) for i in range(161)] for j in range(161)]
(base/'src/elevation.json').write_text(json.dumps(terrain))
