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
WITCH_MEANING=('docs/issue60/w1/witch-meaning-20261217.json','7e2924420574fdcb6ce2bb97163f1dedf4077d1543247b0c6c1e1dd623c060ff')
LAYERS.insert(0,WITCH_MEANING)

AVENGE_U23=('docs/issue60/w1/lv4-u23-avenge.json','f435f70180e8d40221aa3af6b5c17073cd7aa26a1e3bf5154db4640dcae5a401')
LAYERS.insert(0,AVENGE_U23)
PAGE228_U21=('docs/issue60/w1/lv4-u21-page228.json','ccc009a17ca3f45642f79f43fa5038cb465c51afe01aed894be1fb93e820a9ac')
LAYERS.insert(0,PAGE228_U21)
DISGUSTING_U22=('docs/issue60/w1/lv4-u22-disgusting.json','9e7652b94dc3049089bdf2e7b8d6d13104d64e5c1ab6cef73510bcde6b9f2890')
LAYERS.insert(0,DISGUSTING_U22)
HEADWORDS_U23=('docs/issue60/w1/lv4-u23-cyclone-stocking.json','4132eb1a0c0bab4cf7895393a90047a0e61771fd5403ea31cc3c72e01edc4e3c')
LAYERS.insert(0,HEADWORDS_U23)
NYLON_U24=('docs/issue60/w1/lv4-u24-nylon.json','9781e3bbb933e64e50fe91311e7c0fd674653065b1dcc0237a0d6f97b61627da')
LAYERS.insert(0,NYLON_U24)
EMBARRASSING_U03=('docs/issue60/w1/lv4-u03-embarrassing.json','806ab2d6bb7e1f3012a29ffe0f7ea386839f9f10aab6356dbfe45ce1bdfa1144')
LAYERS.insert(0,EMBARRASSING_U03)
HEADWORDS_U04=('docs/issue60/w1/lv4-u04-essentially-accomplished.json','3b7b489cd048eeb8e47d0eac9f08a4c03510868987f2be71162658799b738af0')
LAYERS.insert(0,HEADWORDS_U04)
HEADWORDS_U05=('docs/issue60/w1/lv4-u05-headwords.json','66c52261591d7b8b20391c431e8faa2ac7e2b92176c247be024c0f7e7de99786')
LAYERS.insert(0,HEADWORDS_U05)
ISOLATED_U08=('docs/issue60/w1/lv4-u08-isolated.json','8bc158142fd8084a5f22f536c1949426a7d13361eb58190fe51bc87c52776dff')
LAYERS.insert(0,ISOLATED_U08)
HEADWORDS_U09=('docs/issue60/w1/lv4-u09-headwords.json','5cabb87f01410a6e9c230ad677e62e9325545ff13aa5d477b030b41e00d05104')
LAYERS.insert(0,HEADWORDS_U09)
HEADWORDS_U10=('docs/issue60/w1/lv4-u10-headwords.json','c0cbd4c507cdd44714ea5538ea8656bdb6511b8663d09fc74272c6f86d505807')
LAYERS.insert(0,HEADWORDS_U10)
HEADWORDS_U11=('docs/issue60/w1/lv4-u11-headwords.json','9146115b3f6fea454276bdc8a5bc74c7ef595954aa79b165d971fd24c7779a31')
LAYERS.insert(0,HEADWORDS_U11)
HEADWORDS_U12=('docs/issue60/w1/lv4-u12-headwords.json','75763c5872bb517afff44d3495f7f6e693ad76c05d5c337961c37c90147f1a67')
LAYERS.insert(0,HEADWORDS_U12)
HEADWORDS_U13=('docs/issue60/w1/lv4-u13-headwords.json','94c0c7d3f1c242b1c5c796eb79b200b5323ad5373f07e3b5786cf94d360b8198')
LAYERS.insert(0,HEADWORDS_U13)
HEADWORDS_U14=('docs/issue60/w1/lv4-u14-headwords.json','b2f23b40f5af1774d5e7d31018f988da75e6907f3256d39da1dcd3a15e4f4a3b')
LAYERS.insert(0,HEADWORDS_U14)
HEADWORDS_U15=('docs/issue60/w1/lv4-u15-headwords.json','77d81a3c1f83d79a4acb4fa50c9f73e194cb8e6becfb68fbf26750ad8fbe2646')
LAYERS.insert(0,HEADWORDS_U15)
HEADWORDS_U16=('docs/issue60/w1/lv4-u16-headwords.json','8ae0ac4e30f1238386d68390beeb6134b1c815d93b02021cc952a11cdb3bbe49')
LAYERS.insert(0,HEADWORDS_U16)
RELATED_U07=('docs/issue60/w1/lv4-u07-related.json','52d8e9eb080dee835d8a524df765eded2fc1fe5618fd4b9a55887ec616d2eed8')
RELATED_U02=('docs/issue60/w1/lv4-u02-related.json','8cf07d6e02121e3acfff8a662bb4be6f17bfe5abe6b6a632380c5775a619ad52')
RELATED_U08=('docs/issue60/w1/lv4-u08-related.json','20f8f0fc9f3e16864a71f58f37bc75e84ee16de3ca672c60bc9b26bfc27ac31c')
RELATED_U09=('docs/issue60/w1/lv4-u09-related.json','c8db54fe52232061e0de0f3cff0651f4d8bc79d7ca64f0f3f174ab3aaf9b02e9')
RELATED_U14=('docs/issue60/w1/lv4-u14-related.json','cf98366f1fe97e97e7aab90c57fff58ca783e195053e0f6a782e2331d955a991')
RELATED_LINKS=[(RELATED_U14,14),(RELATED_U09,9),(RELATED_U08,8),(RELATED_U02,2),(RELATED_U07,7)]
LAYERS[:0]=[layer for layer,_ in RELATED_LINKS]
CARDS_U01=('docs/issue60/w1/lv4-u01-related-cards.json','387a7d9cf96e2e614bb58e7a3672da6837a70e55dbe326a9e0f5d2b11bff46d5')
CARDS_U02=('docs/issue60/w1/lv4-u02-related-cards.json','eb158b36429a7bd9947464e01f7c534eda75263c77ea3b05c82ba66fc2f712c4')
CARDS_U03=('docs/issue60/w1/lv4-u03-related-cards.json','023884095ecb947e2b17cdded31375253a7e3693e6aa4db86b7a8acc9ec9acd9')
CARDS_U04=('docs/issue60/w1/lv4-u04-related-cards.json','014cf0ac94a7a25cf7acd98e6b8c5af8f7cde104f4f73e0e3413c79f14b6945b')
CARDS_U05=('docs/issue60/w1/lv4-u05-related-cards.json','3170c09cb6fe1ba53b96c73b06e3c4d990d7c1e60eea46bd7dbe5766071b253e')
CARDS_U06=('docs/issue60/w1/lv4-u06-related-cards.json','a51ad43243893743ec74a5b8a7ec960bf3e519ea8a9a99821a7f4ad7a670a2f9')
CARDS_U07=('docs/issue60/w1/lv4-u07-related-cards.json','da8f2ca6f0f88442c56e294c152d06a2c774ac41b11c1bb88fec8f11b65e1d04')
CARDS_U08=('docs/issue60/w1/lv4-u08-related-cards.json','2d148cf730d902ab659bf2d1a745a238b1cd7b6a28bc280d9baf74d96b860eda')
CARDS_U09=('docs/issue60/w1/lv4-u09-related-cards.json','0e206e6d0031dfa9e64d90d1c1d3b92c9c0d5527e4ecd63b5bd71401bc8d0705')
CARDS_U10=('docs/issue60/w1/lv4-u10-related-cards.json','062b6d0c5047569a232b59a9b76e48caee0a25ef0a9d7661308ce3668c2e50e5')
CARDS_U11=('docs/issue60/w1/lv4-u11-related-cards.json','57ab3f1e7af7b2394cd60a88876002141915ea6a5b37a1d1f3f2a30c36a3d17a')
CARDS_U12=('docs/issue60/w1/lv4-u12-related-cards.json','e980f5312d11e582ff60e395376742b202a0e920c058787774e953670e20cda8')
CARDS_U13=('docs/issue60/w1/lv4-u13-related-cards.json','2e429ad0bf95e136a3e2846e63035a5cc3ea11331e16bf404a93c2ba0f9696f2')
CARDS_U14=('docs/issue60/w1/lv4-u14-related-cards.json','515c01b3a6949cd2c67f3759b6c32e40d1a382c99528b3bfac25af90d056007a')
CARDS_U15=('docs/issue60/w1/lv4-u15-related-cards.json','709d66bfcf78f55781041ec07dde41c1ad12d221ae107f77774d2551f592aebc')
CARDS_U16=('docs/issue60/w1/lv4-u16-related-cards.json','28af37bcfd0eb94369068d1fddcb3b628cfc6f85aa2c5e6f0bdc708b1c37322a')
CARDS_U21=('docs/issue60/w1/lv4-u21-related-cards.json','fa6f695e774a5b00634802843ce6209647a73b1c9b495c8fd8c414128dec3e5a')
CARDS_U22=('docs/issue60/w1/lv4-u22-related-cards.json','0752c13de77b150b966e6ea1be2a24039ef6068a048a09c04b0a6f3617fc222d')
CARDS_U23=('docs/issue60/w1/lv4-u23-related-cards.json','1f2cb68a2c0e2b68ed9299e074c9af0fd66d4d736896f4aa875fa3d2817dad24')
CARDS_U24=('docs/issue60/w1/lv4-u24-related-cards.json','1ae70c36eedca3a5a8ec675790b08466b24900eb467f9346d35e573727f0afbd')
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
REUSE_U23=('docs/issue60/w1/lv4-u23-reuse.json','2fc608c0b22f18cf343cd6b6c4c3eb2bcda4d942352780d85d19ea4a135aeec1')
LAYERS.insert(0,REUSE_U23)
SHARED_ADJECTIVES={
 5:('docs/issue60/w1/lv4-u05-shared-adjective.json','999d1c2809091dfbf58cac50922eab4a0bc60168284ca17a4102974c28a72e7b'),
 12:('docs/issue60/w1/lv4-u12-shared-adjective.json','ed497cb8d819c45ccf983ba3e7c8bba0dda3e6079fc4c8d7f46920afb4bee26f'),
 13:('docs/issue60/w1/lv4-u13-shared-adjective.json','e03ca9a63f98c85444164890b614758125c20123ee732680ce81d6dae3b90bd2'),
}
LAYERS[:0]=SHARED_ADJECTIVES.values()
NOTWITHSTANDING_U05=('docs/issue60/w1/lv4-u05-notwithstanding.json','17674855589e35a1ad31a97c88c9a47793abb44c1e07226352715efa5bc69940')
LAYERS.insert(0,NOTWITHSTANDING_U05)
ENDLESS_U09=('docs/issue60/w1/lv4-u09-endless.json','0a64ba9ce21e44c502466b3f6e8af3eaf107165d72c289f9a04bc209228ff173')
LAYERS.insert(0,ENDLESS_U09)
SUPPLEMENTS_U19=('docs/issue60/w1/lv4-u19-supplements.json','20d5a246f2a692fd02dcd6831d9418a1ed8df88248b5abb04ec8581e5d69ecac')
LAYERS.insert(0,SUPPLEMENTS_U19)
LV3_U03_CARDS=('docs/issue60/w1/lv3-u03-remaining-cards.json','0d3e77f97a0c786926fc7544aef62ccce98703034bf5c5d74f0d7d06538f51fc')
LAYERS.insert(0,LV3_U03_CARDS)
LV3_EXISTING_CARDS=('docs/issue60/w1/lv3-existing-card-links.json','e28dccad163373c3cf0c05a690a927c37786a3339fa26815a92298a0f0a66a4c')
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
