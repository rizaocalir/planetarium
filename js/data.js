// Metinler ve sabit gök verisi. Konumlar J2000 (derece).
const CON_TR = {And:'Andromeda',Ant:'Pompa',Aps:'Cennetkuşu',Aqr:'Kova',Aql:'Kartal',Ara:'Sunak',Ari:'Koç',Aur:'Arabacı',Boo:'Çoban',Cae:'Çelikkalem',Cam:'Zürafa',Cnc:'Yengeç',CVn:'Av Köpekleri',CMa:'Büyük Köpek',CMi:'Küçük Köpek',Cap:'Oğlak',Car:'Karina',Cas:'Kraliçe',Cen:'Erboğa',Cep:'Kral',Cet:'Balina',Cha:'Bukalemun',Cir:'Pergel',Col:'Güvercin',Com:'Berenis’in Saçı',CrA:'Güneytacı',CrB:'Kuzeytacı',Crv:'Karga',Crt:'Kupa',Cru:'Güneyhaçı',Cyg:'Kuğu',Del:'Yunus',Dor:'Kılıçbalığı',Dra:'Ejderha',Equ:'Tay',Eri:'Irmak',For:'Ocak',Gem:'İkizler',Gru:'Turna',Her:'Herkül',Hor:'Saat',Hya:'Suyılanı',Hyi:'Küçük Suyılanı',Ind:'Kızılderili',Lac:'Kertenkele',Leo:'Aslan',LMi:'Küçük Aslan',Lep:'Tavşan',Lib:'Terazi',Lup:'Kurt',Lyn:'Vaşak',Lyr:'Çalgı',Men:'Masa',Mic:'Mikroskop',Mon:'Tekboynuz',Mus:'Sinek',Nor:'Gönye',Oct:'Sekizlik',Oph:'Yılancı',Ori:'Avcı',Pav:'Tavus',Peg:'Kanatlıat',Per:'Kahraman',Phe:'Anka',Pic:'Ressam',Psc:'Balıklar',PsA:'Güneybalığı',Pup:'Pupa',Pyx:'Pusula',Ret:'Ağcık',Sge:'Okçuk',Sgr:'Yay',Sco:'Akrep',Scl:'Heykeltıraş',Sct:'Kalkan',Ser:'Yılan',Sex:'Altılık',Tau:'Boğa',Tel:'Teleskop',Tri:'Üçgen',TrA:'Güneyüçgeni',Tuc:'Tukan',UMa:'Büyük Ayı',UMi:'Küçük Ayı',Vel:'Yelken',Vir:'Başak',Vol:'Uçanbalık',Vul:'Tilkicik'};

const PLANETS = [
  {id:'Sun',name:'Güneş',col:'#fff0c2',r:15,about:'Dünya’ya en yakın yıldız. Işığı bize yaklaşık 8 dakikada ulaşır. Güneş’e asla özel filtresiz dürbün ya da teleskopla bakmayın.'},
  {id:'Moon',name:'Ay',col:'#f3efe2',r:12,about:'Her gece yıldızların arasında doğuya doğru yaklaşık 13 derece ilerler; bu yüzden ertesi gün daha geç doğar.'},
  {id:'Mercury',name:'Merkür',col:'#d9cbb8',r:3.4,see:'Çıplak göz, açık ufuk',about:'Güneş’ten hiç fazla uzaklaşmadığı için yalnız alacakaranlıkta, ufka yakın görünür. Onu görmüş olmak başlı başına bir başarıdır.'},
  {id:'Venus',name:'Venüs',col:'#fffbe9',r:5.4,see:'Çıplak göz',about:'Ay’dan sonra gecenin en parlak cismi. Kalın bulutları güneş ışığının büyük bölümünü geri yansıtır. Teleskopta Ay gibi evreler gösterir.'},
  {id:'Mars',name:'Mars',col:'#ff9a6b',r:4.2,see:'Çıplak göz',about:'Turuncu rengi yüzeyindeki demir oksitten, yani pastan gelir. Yaklaşık 26 ayda bir Dünya’ya yaklaşır ve aylar içinde belirgin biçimde parlar.'},
  {id:'Jupiter',name:'Jüpiter',col:'#ffe9c4',r:5.2,see:'Çıplak göz; uyduları için dürbün',about:'Güneş Sistemi’nin en büyük gezegeni. Sabit tutulan bir dürbünle yanında dizilen dört büyük uydusu seçilir: İo, Europa, Ganymede ve Callisto. Galileo onları 1610’da böyle gördü.'},
  {id:'Saturn',name:'Satürn',col:'#f2dba6',r:4.4,see:'Çıplak göz; halkası için küçük teleskop',about:'Sakin, sarımsı bir ışıkla parlar. Halkasını görmek için 25–30 kat büyüten küçük bir teleskop yeter. Halkanın bize göre eğimi yaklaşık 29 yıllık turu boyunca değişir.'},
  {id:'Uranus',name:'Uranüs',col:'#b5e6e4',r:2.6,see:'Dürbün',about:'Çok karanlık bir gökte gözle seçilebilme sınırındadır; dürbünle soluk, mavi-yeşil bir nokta olarak görünür.'},
  {id:'Neptune',name:'Neptün',col:'#9fc4f2',r:2.4,see:'Teleskop',about:'Çıplak gözle görülemeyen tek gezegen. 1846’da, önce hesapla yeri öngörülüp sonra teleskopla bulundu.'}];

const DSO = [
  ['M31','Andromeda Galaksisi',10.68,41.27,3.4,'Çıplak göz (karanlık gök)','Yaklaşık 2,5 milyon ışık yılı uzakta. Çıplak gözle görülebilen en uzak cisimlerden biri: gözünüze ulaşan ışık yola çıktığında Homo sapiens henüz yoktu.'],
  ['M42','Orion Bulutsusu',83.82,-5.39,4,'Çıplak göz, dürbünle çok daha güzel','Yaklaşık 1.340 ışık yılı uzakta, içinde yeni yıldızların doğduğu bir gaz ve toz bulutu.'],
  ['M45','Ülker (Pleiades)',56.75,24.12,1.6,'Çıplak göz','Yaklaşık 440 ışık yılı uzakta genç bir açık küme. Çoğu kişi gözle altı yedi yıldız sayar; kümede binden fazla yıldız vardır.'],
  ['M44','Arıkovanı Kümesi',130.1,19.67,3.7,'Dürbün','Yengeç’in ortasında, dürbün alanını dolduran bir açık küme.'],
  ['M13','Herkül Küresel Kümesi',250.42,36.46,5.8,'Dürbün','Yaklaşık 25.000 ışık yılı uzakta, yüz binlerce yaşlı yıldızdan oluşan bir küre.'],
  ['NGC 869','Çift Küme',35.2,57.14,4.3,'Çıplak göz ya da dürbün','Kahraman ile Kraliçe arasında yan yana duran iki açık yıldız kümesi.'],
  ['M8','Lagün Bulutsusu',270.92,-24.38,6,'Dürbün','Yay yönünde, Samanyolu’nun parlak bölümünde bir yıldız oluşum bölgesi.'],
  ['M7','Ptolemaios Kümesi',268.46,-34.79,3.3,'Çıplak göz','Akrep’in iğnesinin yanında, MS 130’da kayda geçmiş bir açık küme.'],
  ['NGC 5139','Omega Centauri',201.7,-47.48,3.9,'Çıplak göz (güney enlemleri)','Samanyolu’nun en büyük küresel kümesi; yaklaşık on milyon yıldız barındırır.'],
  ['NGC 3372','Karina Bulutsusu',161.26,-59.87,3,'Çıplak göz (güney enlemleri)','Orion Bulutsusu’ndan daha büyük ve daha parlak dev bir yıldız oluşum bölgesi.'],
  ['LMC','Büyük Macellan Bulutu',80.89,-69.76,.9,'Çıplak göz','Yaklaşık 160.000 ışık yılı uzakta, Samanyolu’nun uydu galaksisi.'],
  ['SMC','Küçük Macellan Bulutu',13.19,-72.83,2.7,'Çıplak göz','Yaklaşık 200.000 ışık yılı uzakta küçük bir uydu galaksi.'],
  ['47 Tuc','47 Tucanae',6.02,-72.08,4.1,'Çıplak göz','Küçük Macellan Bulutu’nun yanında parlak bir küresel küme; bulutla ilgisi yoktur, çok daha yakındır.']
].map(([id,name,ra,dec,mag,see,about])=>({kind:'dso',id,name,ra,dec,mag,see,about}));

// ad, doruk [ay,gün], başlangıç, bitiş, saçılma noktası, saatlik en yüksek sayı (ZHR), kaynak
const SHOWERS = [
  ['Quadrantidler',[1,3],[12,28],[1,12],230,49,80,'2003 EH1 adlı küçük gezegenin'],
  ['Lyridler',[4,22],[4,14],[4,30],271,34,18,'Thatcher Kuyrukluyıldızı’nın'],
  ['Eta Aquaridler',[5,6],[4,19],[5,28],338,-1,50,'Halley Kuyrukluyıldızı’nın'],
  ['Güney Delta Aquaridler',[7,31],[7,12],[8,23],340,-16,25,'büyük olasılıkla 96P/Machholz Kuyrukluyıldızı’nın'],
  ['Perseidler',[8,12],[7,17],[8,24],48,58,100,'Swift–Tuttle Kuyrukluyıldızı’nın'],
  ['Orionidler',[10,21],[10,2],[11,7],95,16,20,'Halley Kuyrukluyıldızı’nın'],
  ['Leonidler',[11,17],[11,6],[11,30],152,22,10,'Tempel–Tuttle Kuyrukluyıldızı’nın'],
  ['Geminidler',[12,14],[12,4],[12,20],112,33,120,'Phaethon adlı küçük gezegenin'],
  ['Ursidler',[12,22],[12,17],[12,26],217,76,10,'Tuttle Kuyrukluyıldızı’nın']
].map(([name,peak,from,to,ra,dec,zhr,src])=>({kind:'shower',id:name,name,peak,from,to,ra,dec,zhr,src}));

const STAR_ALIAS = {Polaris:'Kutup Yıldızı',Sirius:'Akyıldız (Sirius)'};
const STAR_ABOUT = {
  Sirius:'Gece göğünün en parlak yıldızı ve en yakın komşularımızdan: 8,6 ışık yılı. Ufka yakınken atmosfer yüzünden renk renk kırpışır.',
  Canopus:'Gece göğünün ikinci parlak yıldızı, yaklaşık 310 ışık yılı uzakta. Uzay araçları yön bulmak için sık sık ona bakar.',
  Arcturus:'Kuzey göğünün en parlak yıldızı; 37 ışık yılı uzakta turuncu bir dev.',
  Vega:'25 ışık yılı uzakta. Dünya ekseninin yavaş salınımı yüzünden yaklaşık 12.000 yıl sonra kutup yıldızı rolünü o üstlenecek.',
  Capella:'Yaklaşık 43 ışık yılı uzakta. Tek nokta gibi görünür ama iki sarı dev birbirinin çevresinde döner.',
  Rigel:'Avcı’nın ayağı: yaklaşık 860 ışık yılı uzakta, Güneş’ten on binlerce kat parlak mavi bir üstdev.',
  Betelgeuse:'Avcı’nın omzu: ömrünün sonuna yaklaşan kırmızı bir üstdev. Güneş’in yerinde olsaydı Mars’ın yörüngesine kadar uzanırdı.',
  Polaris:'Dünya’nın dönme ekseni neredeyse tam onu gösterdiği için bütün gece yerinde durur ve kuzeyi işaret eder. En parlak yıldız değildir; parlaklıkta 50. sıralardadır.',
  Aldebaran:'Boğa’nın gözü; 65 ışık yılı uzakta turuncu bir dev.',
  Antares:'Adı “Ares’in rakibi” demektir; kızıl rengiyle Mars’a benzer. Yaklaşık 550 ışık yılı uzakta bir üstdev.',
  Altair:'17 ışık yılı uzakta. Kendi çevresinde öyle hızlı döner (yaklaşık 9 saatte bir) ki kutuplarından basıktır.',
  Deneb:'Çıplak gözle görülen en uzak parlak yıldızlardan; bin ışık yılından çok daha uzakta.',
  Spica:'Yaklaşık 250 ışık yılı uzakta, birbirine çok yakın dönen iki sıcak mavi yıldız.',
  Regulus:'Aslan’ın kalbi; 79 ışık yılı uzakta. Ekliptiğe çok yakın olduğu için Ay sık sık yanından geçer.',
  Pollux:'34 ışık yılı uzakta turuncu bir dev. Çevresinde dönen bir gezegeni vardır.',
  Castor:'Göze tek yıldız gibi görünür, aslında altı yıldızlı bir sistemdir.',
  Procyon:'11,5 ışık yılı uzakta. Adı “köpekten önce” demektir: Akyıldız’dan az önce doğar.',
  Fomalhaut:'25 ışık yılı uzakta; güneyin yıldızca fakir bölgesinde tek başına parlar.',
  Algol:'Yaklaşık üç günde bir, sönük eşi önünden geçtiğinde birkaç saatliğine belirgin biçimde kararır.',
  Mizar:'Yanındaki sönük Alcor’la birlikte eski bir göz testi. Seçebiliyor musunuz?',
  'Rigil Kentaurus':'Güneş’ten sonra en yakın yıldız sistemi olan Alfa Centauri’nin parlak üyesi: 4,4 ışık yılı.',
  Achernar:'Yaklaşık 140 ışık yılı uzakta; çok hızlı döndüğü için bilinen en basık yıldızlardan.'
};

// Turun yıldızlı durakları. w: öncelik, at: bakış merkezi, lines: çizilecek şekil, dash: kılavuz çizgi, ring: halka içine alınanlar
const STOPS = [
  {id:'orion',w:10,min:28,fov:42,con:['Ori'],at:['Betelgeuse','Rigel','Bellatrix','Saiph'],title:'Avcı ve kuşağı',see:'Çıplak göz; bulutsu için dürbün',
   lines:[['Alnitak','Alnilam','Mintaka']],ring:['Betelgeuse','Rigel','M42'],
   text:'Yan yana dizilmiş üç yıldızı bulun: Avcı’nın kuşağı. Kuşağın bir yanında kızıl Betelgeuse, öbür yanında mavi Rigel parlar. Renk farkı sıcaklık farkıdır; mavi olan çok daha sıcaktır. Kuşaktan sarkan kılıcın ortasındaki puslu nokta, yıldızların doğduğu Orion Bulutsusu’dur.'},
  {id:'hexagon',w:8,min:30,fov:88,con:[],at:['Sirius','Procyon','Pollux','Capella','Aldebaran','Rigel'],title:'Kış Altıgeni',see:'Çıplak göz',
   lines:[['Sirius','Procyon','Pollux','Capella','Aldebaran','Rigel','Sirius']],ring:['Sirius'],
   text:'Göğün en parlak yıldızlarından altısı dev bir halka çizer: Akyıldız, Procyon, Pollux, Capella, Aldebaran ve Rigel. En parlakları Akyıldız yalnız 8,6 ışık yılı uzakta. Şehir ışığında bile altısını da sayabilirsiniz.'},
  {id:'taurus',w:7,min:30,fov:32,con:['Tau'],at:['Aldebaran','M45'],title:'Boğa’nın gözü ve Ülker',see:'Çıplak göz, dürbünle çok güzel',
   lines:[],dash:[['Aldebaran','M45']],ring:['M45','Aldebaran'],
   text:'Turuncu Aldebaran Boğa’nın gözüdür. Az ötedeki minik yıldız öbeği ise Ülker: aynı buluttan birlikte doğmuş, yaklaşık 100 milyon yaşında bir küme. Kaç yıldız sayabildiğinize bakın; altı yedi iyi bir sonuçtur.'},
  {id:'andromeda',w:7,min:35,fov:48,con:['And'],at:['Alpheratz','Mirach','M31'],title:'Andromeda Galaksisi',see:'Karanlık gökte çıplak göz, yoksa dürbün',
   lines:[['Markab','Scheat','Alpheratz','Algenib','Markab']],dash:[['Alpheratz','Mirach','M31']],ring:['M31'],
   text:'Kanatlıat’ın büyük karesinden yola çıkın: köşedeki Alpheratz’dan Mirach’a, oradan yukarı kıvrılın. Oradaki soluk leke başka bir galaksi, 2,5 milyon ışık yılı ötede. Doğrudan bakmayın; gözünüzü hafifçe yana kaydırınca daha iyi seçilir.'},
  {id:'polaris',w:7,min:18,fov:62,con:['UMi'],at:['Polaris','Dubhe'],title:'Kuzeyi bulmak',see:'Çıplak göz',
   lines:[['Alkaid','Mizar','Alioth','Megrez','Phecda','Merak','Dubhe','Megrez']],dash:[['Merak','Dubhe','Polaris']],ring:['Polaris'],
   text:'Büyük Ayı’nın kepçesini bulun. Kepçenin ucundaki iki yıldızı, Merak ile Dubhe’yi birleştirip çizgiyi beş kat uzatın: Kutup Yıldızı. Gece boyunca bütün gök onun çevresinde döner, o yerinde kalır. Ufuktan yüksekliği de aşağı yukarı bulunduğunuz enlemi verir.'},
  {id:'cassiopeia',w:5,min:30,fov:36,con:['Cas'],at:['Gamma Cas','Schedar','NGC 869'],title:'Kraliçe’nin W’si',see:'Çıplak göz; Çift Küme için dürbün',
   lines:[['Caph','Schedar','Gamma Cas','Ruchbah','Segin']],ring:['NGC 869'],
   text:'Beş yıldızlı bu zikzak, saatine göre W ya da M gibi görünür. Kutup Yıldızı’na göre Büyük Ayı’nın karşı tarafında durur; biri alçaldığında öbürü yükselir. Yanındaki soluk leke Çift Küme’dir: dürbün alanında iki yıldız kümesi birden.'},
  {id:'triangle',w:9,min:32,fov:66,con:[],at:['Vega','Deneb','Altair'],title:'Yaz Üçgeni',see:'Çıplak göz',
   lines:[['Vega','Deneb','Altair','Vega']],ring:['Vega'],
   text:'Üç ayrı takımyıldızın en parlak yıldızları: Vega, Deneb ve Altair. Vega 25 ışık yılı uzakta, Deneb ise bin ışık yılından çok daha uzakta; yine de neredeyse eş parlaklar, çünkü Deneb gerçekte olağanüstü ışıltılı bir üstdev. Karanlık bir gökte Samanyolu üçgenin içinden geçer.'},
  {id:'arc',w:8,min:28,fov:78,con:['Boo'],at:['Arcturus','Spica','Alkaid'],title:'Yayı izle, Arcturus’a var',see:'Çıplak göz',
   lines:[['Alkaid','Mizar','Alioth','Megrez','Phecda','Merak','Dubhe','Megrez']],dash:[['Alioth','Mizar','Alkaid','Arcturus','Spica']],ring:['Arcturus','Spica'],
   text:'Büyük Ayı’nın kepçe sapındaki kıvrımı sürdürün: önce turuncu Arcturus’a, sonra mavi-beyaz Spica’ya varırsınız. Arcturus kuzey göğünün en parlak yıldızıdır ve 37 ışık yılı uzaktadır.'},
  {id:'leo',w:6,min:30,fov:44,con:['Leo'],at:['Regulus','Denebola','Algieba'],title:'Aslan’ın yelesi',see:'Çıplak göz',
   lines:[['Regulus','Algieba','Denebola']],ring:['Regulus'],
   text:'Ters çevrilmiş bir soru işareti arayın: Aslan’ın başı ve yelesi. Dibindeki parlak nokta Regulus, aslanın kalbi. Güneş’in yıllık yolunun hemen üstünde durduğu için Ay ve gezegenler sık sık yanından geçer.'},
  {id:'scorpius',w:9,min:14,fov:44,con:['Sco'],at:['Antares','Shaula'],title:'Akrep ve Antares',see:'Çıplak göz',
   lines:[],ring:['Antares'],
   text:'Adına gerçekten benzeyen ender takımyıldızlardan. Kalbindeki kızıl yıldız Antares, yaklaşık 550 ışık yılı uzakta bir üstdevdir. Oradan aşağı inip kıvrılan kuyruğu, ucundaki iğneye kadar izleyin.'},
  {id:'sagittarius',w:8,min:14,fov:40,con:['Sgr'],at:['Kaus Australis','Nunki','Alnasl'],title:'Galaksinin merkezine doğru',see:'Çıplak göz; karanlık gök',
   lines:[['Alnasl','Kaus Media','Kaus Australis','Alnasl'],['Kaus Media','Kaus Borealis','Nunki','Ascella','Kaus Australis']],ring:['M8'],
   text:'Yay’ın parlak yıldızları bir çaydanlık çizer. Ağzından çıkan “buhar” Samanyolu’nun en yoğun yeridir. O yöne bakarken, yaklaşık 26.000 ışık yılı ötedeki galaksi merkezine bakıyorsunuz.'},
  {id:'gemini',w:4,min:35,fov:38,con:['Gem'],at:['Castor','Pollux','Alhena'],title:'İkizler',see:'Çıplak göz',lines:[['Castor','Pollux']],ring:[],
   text:'Yan yana iki parlak yıldız, iki kardeşin başlarıdır. Turuncumsu olan Pollux, dev bir yıldız. Beyaz olan Castor ise göze tek görünen altı yıldızlı bir sistem.'},
  {id:'crux',w:11,min:16,fov:46,con:['Cru'],at:['Acrux','Hadar','Mimosa'],title:'Güneyhaçı',see:'Çıplak göz',
   lines:[['Acrux','Gacrux'],['Mimosa','Imai']],dash:[['Rigil Kentaurus','Hadar']],ring:['Rigil Kentaurus'],
   text:'Göğün en küçük takımyıldızı, ama kuzey ucundan güney ucuna uzatılan çizgi güney gök kutbunu bulmaya yarar. Yanındaki iki işaretçi yıldızdan parlak olanı Alfa Centauri: Güneş’ten sonra en yakın yıldız sistemi, 4,4 ışık yılı.'},
  {id:'clouds',w:9,min:22,fov:56,con:[],at:['LMC','SMC'],title:'Macellan Bulutları',see:'Çıplak göz; karanlık gök',lines:[],ring:['LMC','SMC'],
   text:'Bulut gibi görünen bu iki soluk leke birer galaksi: Samanyolu’nun küçük komşuları, yaklaşık 160.000 ve 200.000 ışık yılı uzakta. Yalnız güney enlemlerinden iyi görünürler.'},
  {id:'fomalhaut',w:3,min:25,fov:50,con:['PsA'],at:['Fomalhaut'],title:'Yalnız yıldız Fomalhaut',see:'Çıplak göz',lines:[],ring:['Fomalhaut'],
   text:'Göğün boş görünen bu bölgesinde tek parlak nokta Fomalhaut. 25 ışık yılı uzakta, çevresinde geniş bir toz halkası bulunan genç bir yıldız.'}
];

const CITIES = [
  ['Adana',37,35.32,'Europe/Istanbul'],['Ankara',39.93,32.86,'Europe/Istanbul'],['Antalya',36.9,30.7,'Europe/Istanbul'],['Bursa',40.19,29.06,'Europe/Istanbul'],['Diyarbakır',37.91,40.24,'Europe/Istanbul'],['Erzurum',39.9,41.27,'Europe/Istanbul'],['Eskişehir',39.78,30.52,'Europe/Istanbul'],['Gaziantep',37.07,37.38,'Europe/Istanbul'],['İstanbul',41.01,28.98,'Europe/Istanbul'],['İzmir',38.42,27.14,'Europe/Istanbul'],['Kayseri',38.73,35.48,'Europe/Istanbul'],['Kocaeli',40.77,29.94,'Europe/Istanbul'],['Konya',37.87,32.48,'Europe/Istanbul'],['Samsun',41.29,36.33,'Europe/Istanbul'],['Trabzon',41,39.72,'Europe/Istanbul'],['Van',38.5,43.38,'Europe/Istanbul'],
  ['Lefkoşa',35.19,33.38,'Asia/Nicosia'],['Atina',37.98,23.73,'Europe/Athens'],['Sofya',42.7,23.32,'Europe/Sofia'],['Bükreş',44.43,26.1,'Europe/Bucharest'],['Bakü',40.41,49.87,'Asia/Baku'],['Tiflis',41.72,44.79,'Asia/Tbilisi'],['Moskova',55.76,37.62,'Europe/Moscow'],['Berlin',52.52,13.4,'Europe/Berlin'],['Viyana',48.21,16.37,'Europe/Vienna'],['Zürih',47.37,8.54,'Europe/Zurich'],['Paris',48.86,2.35,'Europe/Paris'],['Brüksel',50.85,4.35,'Europe/Brussels'],['Amsterdam',52.37,4.9,'Europe/Amsterdam'],['Londra',51.51,-.13,'Europe/London'],['Dublin',53.35,-6.26,'Europe/Dublin'],['Madrid',40.42,-3.7,'Europe/Madrid'],['Lizbon',38.72,-9.14,'Europe/Lisbon'],['Roma',41.9,12.5,'Europe/Rome'],['Varşova',52.23,21.01,'Europe/Warsaw'],['Kopenhag',55.68,12.57,'Europe/Copenhagen'],['Oslo',59.91,10.75,'Europe/Oslo'],['Stockholm',59.33,18.07,'Europe/Stockholm'],['Helsinki',60.17,24.94,'Europe/Helsinki'],['Tromsø',69.65,18.96,'Europe/Oslo'],['Reykjavik',64.15,-21.94,'Atlantic/Reykjavik'],
  ['Kahire',30.04,31.24,'Africa/Cairo'],['Nairobi',-1.29,36.82,'Africa/Nairobi'],['Lagos',6.52,3.38,'Africa/Lagos'],['Cape Town',-33.92,18.42,'Africa/Johannesburg'],['Dubai',25.2,55.27,'Asia/Dubai'],['Doha',25.29,51.53,'Asia/Qatar'],['Riyad',24.71,46.68,'Asia/Riyadh'],['Taşkent',41.3,69.24,'Asia/Tashkent'],['Almatı',43.24,76.89,'Asia/Almaty'],['Delhi',28.61,77.21,'Asia/Kolkata'],['Singapur',1.35,103.82,'Asia/Singapore'],['Pekin',39.9,116.4,'Asia/Shanghai'],['Seul',37.57,126.98,'Asia/Seoul'],['Tokyo',35.68,139.69,'Asia/Tokyo'],['Sidney',-33.87,151.21,'Australia/Sydney'],['Auckland',-36.85,174.76,'Pacific/Auckland'],
  ['New York',40.71,-74.01,'America/New_York'],['Toronto',43.65,-79.38,'America/Toronto'],['Chicago',41.88,-87.63,'America/Chicago'],['Denver',39.74,-104.99,'America/Denver'],['Los Angeles',34.05,-118.24,'America/Los_Angeles'],['Meksiko',19.43,-99.13,'America/Mexico_City'],['Bogota',4.71,-74.07,'America/Bogota'],['São Paulo',-23.55,-46.63,'America/Sao_Paulo'],['Santiago',-33.45,-70.67,'America/Santiago'],['Buenos Aires',-34.6,-58.38,'America/Argentina/Buenos_Aires']
].map(([name,lat,lon,tz])=>({name,lat,lon,tz}));
