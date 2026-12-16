"""Exact content-only successor projection for immutable older-release fixtures."""
import copy,hashlib,json
from pathlib import Path
MANIFEST='docs/lv4-releases-20261122/U01.json'
PIN='b3e64bec21ee412d7ccaa468b5036a548bfc8ac9b562781b4a59335a6bc79818'
LAYERS=[('docs/lv4-releases-20261122/U24.json','1508417eea545ea0a5f6e2f492abfc20f7e0ab327a304fa7de77b56e377956c7'),('docs/lv4-releases-20261122/U23.json','02cbb6847a98757f5742468decc0e6e0aa2aa7413b24b6f034970405909d5761'),('docs/lv4-releases-20261122/U22.json','80ee2cd905a1ac1b2733279df574a8545505685532782122e943982a8a008b6c'),('docs/lv4-releases-20261122/U21.json','740d7504eba2e353169e7a7212e22e355b8dac3e7782d69e4c08ea92505fc771'),('docs/lv4-releases-20261122/U20.json','42469b26df121686cdb03d4fdc6146b59e638c786d350fc24cd2c40a4fee8fa4'),('docs/lv4-releases-20261122/U19.json','d6121349e6f709e9671edd181e42514666cb4df5959e237ba05d43333b15840e'),('docs/lv4-releases-20261122/U18.json','c4bba42b398df530d6ec2077cba459e751e3bbff66495ca2889df944bcbd7196'),('docs/lv4-releases-20261122/U17.json','c95e1b9b4b932ae2a8d5084d885bff8e4a86279407415955bf10fa6dab82b70a'),('docs/lv4-releases-20261122/U16.json','6ce7f6ff0ba7386d61ff01805482245a552cd6f61c9127afdd8f7ccc17ea8737'),('docs/lv4-releases-20261122/U15.json','a42d90502af08ae33ef05085c3eddec8b82f7ac582471a6ca80d503f2707037d'),('docs/lv4-releases-20261122/U14.json','d5f1cca20ebd526fd41b15d9487fcf903b9868c506897f4e1ec26096bec25d1c'),('docs/lv4-releases-20261122/U13.json','4bc19a907fdb094b861b0060765e4759efa321ddd24875ea70635a5a6c1abef0'),('docs/lv4-releases-20261122/U12.json','d79a38e9a052c763747324a20d03495258a99ae70b3ea0c98032635b869d9e07'),('docs/lv4-releases-20261122/U11.json','879c32c99dbeff85d6b981c59d2e0f9624519388a7726202c0aa996bfae357f6'),('docs/lv4-releases-20261122/U10.json','6f0725434710316fc04d096264d5c3ee190a8edb30a70d9744add3889c56860d'),('docs/lv4-releases-20261122/U09.json','28d43fed408c84d9be5c7fb2ba6be0cb1f351f75b39e02501ccd9d838daa3798'),('docs/lv4-releases-20261122/U08.json','612916bfcd2aa09210efbb4fe622398d6d0594698b8c7fca1bb4e06183bd8b2f'),('docs/lv4-releases-20261122/U07.json','88d95b15bc194ad6bd13a9f26c34ae6ff803359bb68949aedf953725fb5fb316'),('docs/lv4-releases-20261122/U06.json','822e943e2d5b0fe0e40894da457f7b75f1942f75e01a8ca528a3779d6b4c305a'),('docs/lv4-releases-20261122/U05.json','6712a246587467b27b9c6c5be12d968693f92a67e6444d4254de090519746427'),('docs/lv4-releases-20261122/U04.json','5de47824a3c85ed89ae7ffe4d67ba875f0678c54c79f2e12c2fd430a57e5bff4'),('docs/lv4-releases-20261122/U03.json','3b8067666a74a1fb0338b9a04bc6c125e563eddc5d5906914b4e216ccd2c70bc'),('docs/lv4-releases-20261122/U02-assure.json','9454367917fc875b4ed6d32113d052c92c38a7763831c1ac1d080a7752990df5'),('docs/lv4-releases-20261122/U02.json','e3715fdbdf76b2d165327797bc2549ae00d8cfc9c902eaa3bda351ec3aaee292'),(MANIFEST,PIN)]
LAYERS.insert(0,('docs/lv4-releases-20261202/next-partial-approved.json','621df4c31c0efafe45f295aed2c3f3e04808ae11dcd3114ff37808c2cf41410b'))

LAYERS.insert(0,('docs/lv4-releases-20261203/december-tail-approved.json','9688cd997f4ec75368e6311be62632aa73c37e09812118987b2c466f9703ffa1'))

LAYERS.insert(0,('docs/lv4-releases-20261203/december-mapping-approved.json','ed6465294d4190e9426c1867ba7ce014001fa1dec09cc2086664be79623cb3d7'))

SHARED_U21=('docs/issue60/w1/lv4-u21-shared-word.json','2bd8a35d757e2b14e5b7caca1da54c764b545e151a9b1f5b67142fa08bbfa855')
LAYERS.insert(0,SHARED_U21)
AVENGE_U23=('docs/issue60/w1/lv4-u23-avenge.json','2f2f8541452d3951f384ef9e0899334e5448b0828ae59dfdd0f9ed10384943cc')
LAYERS.insert(0,AVENGE_U23)
PAGE228_U21=('docs/issue60/w1/lv4-u21-page228.json','eb202f1adae57c72baa6ec9d7547f37bc7dccae2febe03c7434bfea23868a9a7')
LAYERS.insert(0,PAGE228_U21)
DISGUSTING_U22=('docs/issue60/w1/lv4-u22-disgusting.json','9e6167385e9d2a0cb728a80ba7d68fc5b068e3efb4512d61acae25d9ec2b6486')
LAYERS.insert(0,DISGUSTING_U22)
HEADWORDS_U23=('docs/issue60/w1/lv4-u23-cyclone-stocking.json','72ed072d2b0251c89436b1bf3a147916ee7ac7ecfbb0c17a6915912dce47cfe5')
LAYERS.insert(0,HEADWORDS_U23)
NYLON_U24=('docs/issue60/w1/lv4-u24-nylon.json','29533cd2308002d93aef057bbb97571fdd1daebfc1980c23001b25a243b8ecf9')
LAYERS.insert(0,NYLON_U24)
EMBARRASSING_U03=('docs/issue60/w1/lv4-u03-embarrassing.json','39db2963e3dfd91c2cb5e291a59317010593d84d85b0e3821d7a59169a992e83')
LAYERS.insert(0,EMBARRASSING_U03)
HEADWORDS_U04=('docs/issue60/w1/lv4-u04-essentially-accomplished.json','66507d7f406a79e52bd6bfb8da191488f067bbb3f398400731f0c72d9348f94d')
LAYERS.insert(0,HEADWORDS_U04)
HEADWORDS_U05=('docs/issue60/w1/lv4-u05-headwords.json','8beedf91ce7e6a8162d9d842930d374c81884e9bf23a42b7d9874de4a7a017d9')
LAYERS.insert(0,HEADWORDS_U05)
ISOLATED_U08=('docs/issue60/w1/lv4-u08-isolated.json','e40b6a731a22a7b1f64d293e459dfc1624bc6f99833ed429c0ab9fd3ebf654a6')
LAYERS.insert(0,ISOLATED_U08)
HEADWORDS_U09=('docs/issue60/w1/lv4-u09-headwords.json','5059beb7ff24b5ac7d5dfd6e6450b99f33d91598089eaf20d8581ef5a7d5d28e')
LAYERS.insert(0,HEADWORDS_U09)
HEADWORDS_U10=('docs/issue60/w1/lv4-u10-headwords.json','4c393eddfae465a91ce9330d9cb39c2a3a5e473d689025db4377def340176e58')
LAYERS.insert(0,HEADWORDS_U10)
HEADWORDS_U11=('docs/issue60/w1/lv4-u11-headwords.json','f5516bdb466e40fecb44e959fcac4f0876b73702a4621ac9aa50cd0e1f832c94')
LAYERS.insert(0,HEADWORDS_U11)
HEADWORDS_U12=('docs/issue60/w1/lv4-u12-headwords.json','90b889080f240514cee10a3a854253ea10b5e06c278069e0b28a507e43e5afa1')
LAYERS.insert(0,HEADWORDS_U12)
HEADWORDS_U13=('docs/issue60/w1/lv4-u13-headwords.json','cc98db083f4e60ce37e4e3060e70ae5640cc45e77ac774ab7af7bc39f482f927')
LAYERS.insert(0,HEADWORDS_U13)
HEADWORDS_U14=('docs/issue60/w1/lv4-u14-headwords.json','ada5c3ea48c51f23f5a9ccc1e6829a090593e92d4cb874046a8b3fb09df3c25d')
LAYERS.insert(0,HEADWORDS_U14)
HEADWORDS_U15=('docs/issue60/w1/lv4-u15-headwords.json','0eff3693a46d1920109d68ec7f52c2c81d9ca31da9dc9d43d94820034a05cca1')
LAYERS.insert(0,HEADWORDS_U15)
HEADWORDS_U16=('docs/issue60/w1/lv4-u16-headwords.json','4c34c74d9041cf7b77b91f7c3d4b9d1eb61a05f84876b3452080cc06e571b23f')
LAYERS.insert(0,HEADWORDS_U16)
RELATED_U07=('docs/issue60/w1/lv4-u07-related.json','52d8e9eb080dee835d8a524df765eded2fc1fe5618fd4b9a55887ec616d2eed8')
RELATED_U02=('docs/issue60/w1/lv4-u02-related.json','8cf07d6e02121e3acfff8a662bb4be6f17bfe5abe6b6a632380c5775a619ad52')
RELATED_U08=('docs/issue60/w1/lv4-u08-related.json','20f8f0fc9f3e16864a71f58f37bc75e84ee16de3ca672c60bc9b26bfc27ac31c')
RELATED_U09=('docs/issue60/w1/lv4-u09-related.json','c8db54fe52232061e0de0f3cff0651f4d8bc79d7ca64f0f3f174ab3aaf9b02e9')
RELATED_U14=('docs/issue60/w1/lv4-u14-related.json','cf98366f1fe97e97e7aab90c57fff58ca783e195053e0f6a782e2331d955a991')
RELATED_LINKS=[(RELATED_U14,14),(RELATED_U09,9),(RELATED_U08,8),(RELATED_U02,2),(RELATED_U07,7)]
LAYERS[:0]=[layer for layer,_ in RELATED_LINKS]
CARDS_U01=('docs/issue60/w1/lv4-u01-related-cards.json','f94b8b03e439b6949c84c981bc4d4d598989e32b96a650ac341c414e6a9e7a1d')
CARDS_U02=('docs/issue60/w1/lv4-u02-related-cards.json','53b8cabc5a2ddab46bb4bc521643df3529228b17fed8462a1effda718c44b3eb')
CARDS_U03=('docs/issue60/w1/lv4-u03-related-cards.json','49514dd2cbf021e757ca989f9d6f1c073ba88c8fbd2e477001f2e6fa9b20c0a7')
CARDS_U04=('docs/issue60/w1/lv4-u04-related-cards.json','185392cc9c4a473c4d008f77ff3fb88ed5018ed9f7cafb0292759c135f11726f')
CARDS_U05=('docs/issue60/w1/lv4-u05-related-cards.json','4817f3fddcada2bf04f21007449e111f47e4e3749532857710cf2d0d62515c6c')
CARDS_U06=('docs/issue60/w1/lv4-u06-related-cards.json','81f657cdc548219ce8694675645850cd07f84eb41086bb9f54d32004ac48a1c6')
CARDS_U07=('docs/issue60/w1/lv4-u07-related-cards.json','9af0f4e8584607659fe5eecf214ca931b2430bdcc0331c37bf66d989df9c1f59')
CARDS_U08=('docs/issue60/w1/lv4-u08-related-cards.json','d78ea7fadf49df40824d739a8dd042aaf9f0c74643872a29125ce9a5bafa7d07')
CARDS_U09=('docs/issue60/w1/lv4-u09-related-cards.json','803a12ddea527a9b2cb9622390ac4a59a3c71e72e22cc8b1a9cd1b2797b27991')
CARDS_U10=('docs/issue60/w1/lv4-u10-related-cards.json','e781e7dc5ba4564e31aff75dbc4f5eb9a504b69ae40a5b9af1aab1eabd66236f')
CARDS_U11=('docs/issue60/w1/lv4-u11-related-cards.json','b7a9ae74203c41f7968f55b72d833e078105c49924dcc078c4ed503126424732')
CARDS_U12=('docs/issue60/w1/lv4-u12-related-cards.json','2bc64f68431db86f594124c43d0887a54018af1ebeb5603d1d7efcc2225facc2')
CARDS_U13=('docs/issue60/w1/lv4-u13-related-cards.json','232a31ab8bd0b9ab47f5461b59e15d6316889633a55398ecc2bc35ecf0ca1032')
CARDS_U14=('docs/issue60/w1/lv4-u14-related-cards.json','9c74d28cdaa5fbe64ff4c80e88d7f1b3e99434c1d05209ef5ed37db838d9c36a')
CARDS_U15=('docs/issue60/w1/lv4-u15-related-cards.json','7be28fec4de27fdb8bc3e137ecef2eab0f283576e2f56b3767c91c36ece46a75')
CARDS_U16=('docs/issue60/w1/lv4-u16-related-cards.json','745cbd5de6343dc6604dbf3fb9d81479f5dc121c419b549a12910a9e414b3a55')
CARDS_U21=('docs/issue60/w1/lv4-u21-related-cards.json','1b83ec583a78db1b7f5dbb41bea0b0a9ec8367914ef3b332ab6a635ca6c7de5b')
CARDS_U22=('docs/issue60/w1/lv4-u22-related-cards.json','8c41c151244933b92060bb05fa1f257c5ad44fc1162eff49f8ac3db621967ce6')
CARDS_U23=('docs/issue60/w1/lv4-u23-related-cards.json','0c1ae146d1de0c9f5253ae2435600c3470a4300863b6441b5bd90eab74fe7bdc')
CARDS_U24=('docs/issue60/w1/lv4-u24-related-cards.json','146ed4b583f91000dd73807d87f6c257428f56603a8b17c163d8d2891a6cf2e7')
RELATED_CARDS=[(CARDS_U24,24),(CARDS_U23,23),(CARDS_U22,22),(CARDS_U21,21),(CARDS_U16,16),(CARDS_U15,15),(CARDS_U14,14),(CARDS_U13,13),(CARDS_U12,12),(CARDS_U11,11),(CARDS_U10,10),(CARDS_U09,9),(CARDS_U08,8),(CARDS_U07,7),(CARDS_U06,6),(CARDS_U05,5),(CARDS_U04,4),(CARDS_U03,3),(CARDS_U02,2),(CARDS_U01,1)]
LAYERS[:0]=[layer for layer,_ in RELATED_CARDS]
PLURAL_U05=('docs/issue60/w1/lv4-u05-circumstances.json','e2dd3757dd74c57ba6710648b62bea0bf1b04d484f705abdc140ac682b18fc62')
LAYERS.insert(0,PLURAL_U05)
PLURAL_U12=('docs/issue60/w1/lv4-u12-manners.json','6a340394d6965b7d6fbaa4c7c93bfe033e9b8bb19fcae52ac6bc20cf99651857')
LAYERS.insert(0,PLURAL_U12)
BRITISH_U13=('docs/issue60/w1/lv4-u13-british.json','1bdd5c70e34006106d7d19407a80c9d73d3be850feb3128390ed4dae14f46a5e')
LAYERS.insert(0,BRITISH_U13)
ALIASES_U14=('docs/issue60/w1/lv4-u14-aliases.json','3da809bf61e7159b72acb55d0176a072e6b70f0635d580bb6ea51edd446e5cb7')
LAYERS.insert(0,ALIASES_U14)
REUSE_U16=('docs/issue60/w1/lv4-u16-reuse.json','0fece9b0cd176018ef6a14703986a2127fb8bdd2fe05372d12365003c770f4d5')
LAYERS.insert(0,REUSE_U16)
REUSE_U21=('docs/issue60/w1/lv4-u21-reuse.json','b526612bd673c984c77e4ef6a0702cebcdc9688b2164e42571f05e2880217062')
LAYERS.insert(0,REUSE_U21)
REUSE_U22=('docs/issue60/w1/lv4-u22-reuse.json','caab90bf1f2da0a54bd4a4439d4bc4ec8f2e394c7ce39eb42e948fcb370791e9')
LAYERS.insert(0,REUSE_U22)
REUSE_U23=('docs/issue60/w1/lv4-u23-reuse.json','60d79fdb326f765aa7dc1490ea695dc264af484366e2012853941543ea8fba4f')
LAYERS.insert(0,REUSE_U23)
SHARED_ADJECTIVES={
 5:('docs/issue60/w1/lv4-u05-shared-adjective.json','999d1c2809091dfbf58cac50922eab4a0bc60168284ca17a4102974c28a72e7b'),
 12:('docs/issue60/w1/lv4-u12-shared-adjective.json','ed497cb8d819c45ccf983ba3e7c8bba0dda3e6079fc4c8d7f46920afb4bee26f'),
 13:('docs/issue60/w1/lv4-u13-shared-adjective.json','e03ca9a63f98c85444164890b614758125c20123ee732680ce81d6dae3b90bd2'),
}
LAYERS[:0]=SHARED_ADJECTIVES.values()
NOTWITHSTANDING_U05=('docs/issue60/w1/lv4-u05-notwithstanding.json','7c4c911d8eba963afc6dbbb77427f852c1113039f343072712d9ad5b946210e3')
LAYERS.insert(0,NOTWITHSTANDING_U05)
ENDLESS_U09=('docs/issue60/w1/lv4-u09-endless.json','0a64ba9ce21e44c502466b3f6e8af3eaf107165d72c289f9a04bc209228ff173')
LAYERS.insert(0,ENDLESS_U09)
SUPPLEMENTS_U19=('docs/issue60/w1/lv4-u19-supplements.json','ba5e9bb382377901f1bbbd22be0ee264e0dba5485594b81eac74f94aaadbe064')
LAYERS.insert(0,SUPPLEMENTS_U19)
LV3_U03_CARDS=('docs/issue60/w1/lv3-u03-remaining-cards.json','2aff59a77207c78f4281dfabe4a8bc9dbf5ad5fbc87da1bc752e4344293fc271')
LAYERS.insert(0,LV3_U03_CARDS)
LV3_EXISTING_CARDS=('docs/issue60/w1/lv3-existing-card-links.json','e68ef733266e99371b172802f2eef811d73b97a3e05252aa01e218324671b130')
LAYERS.insert(0,LV3_EXISTING_CARDS)

def encoded(value,indent=None):
 return json.dumps(value,ensure_ascii=False,indent=indent,separators=(',',':') if indent is None else None).encode()
def project(root,path,raw):
 authenticated=[]
 for name,pin in LAYERS:
  file=Path(root)/name
  if not file.exists():continue
  manifest=json.loads(file.read_text(encoding='utf-8-sig'))
  if hashlib.sha256(encoded(manifest)).hexdigest()!=pin:raise ValueError('LV4 manifest drift')
  authenticated.append((name,pin,manifest['files'].get(path)))
 for index,(name,pin,_) in enumerate(authenticated):
  earlier=[spec[key]for _,_,spec in authenticated[index+1:]if spec for key in ['beforeHash','afterHash']]
  raw=project_layer(root,path,raw,name,pin,earlier)
 return raw

def project_layer(root,path,raw,manifest_name,pin,earlier_hashes=()):
 file=Path(root)/manifest_name
 if not file.exists():return raw
 manifest=json.loads(file.read_text(encoding='utf-8-sig'))
 if hashlib.sha256(encoded(manifest)).hexdigest()!=pin:raise ValueError('LV4 manifest drift')
 spec=manifest['files'].get(path)
 if not spec:return raw
 raw=raw.replace(b'\r\n',b'\n');digest=hashlib.sha256(raw).hexdigest()
 if digest==spec['beforeHash']or digest in earlier_hashes:return raw
 if digest!=spec['afterHash']:raise ValueError('LV4 U01 complete file drift: '+path)
 value=json.loads(raw)
 def find(x,selector):
  if isinstance(x,list):return [r for v in x for r in find(v,selector)]
  if isinstance(x,dict):return ([x] if all(x.get(k)==v for k,v in selector.items()) else [])+[r for v in x.values() for r in find(v,selector)]
  return []
 for addition in reversed(spec.get('appendedRows',[])):
  rows=value[addition['dataset']]if addition.get('dataset') is not None else value;index=addition['index'];key=addition['key'];expected=addition['row']
  if not isinstance(rows,list)or not isinstance(index,int)or index<0 or key not in expected:raise ValueError('LV4 appended row specification drift')
  matches=[i for i,row in enumerate(rows)if isinstance(row,dict)and row.get(key)==expected[key]]
  if matches!=[index]or (not addition.get('inserted')and len(rows)!=index+1):raise ValueError('LV4 appended row identity/position drift')
  if rows[index]!=expected:raise ValueError('LV4 appended row drift')
  rows.pop(index)
 for op in reversed(spec['operations']):
  rows=find(value[op['dataset']] if 'dataset'in op else value,op['selector'])
  if len(rows)!=1 or rows[0].get(op['field'])!=op['after']:raise ValueError('LV4 U01 field identity drift')
  if op.get('beforePresent',True):rows[0][op['field']]=copy.deepcopy(op['before'])
  else:del rows[0][op['field']]
 if 'beforeMeta'in spec:
  if path.endswith('sa-pack.json'):value['meta']=spec['beforeMeta']
  else:value=spec['beforeMeta']
 result=encoded(value,spec['indent'])+(b'\n' if spec.get('finalNewline',True) else b'')
 if hashlib.sha256(result).hexdigest()!=spec['beforeHash']:raise ValueError('LV4 U01 restored file drift')
 return result
