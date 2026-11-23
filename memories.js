// 把照片、视频放进 media 文件夹，在下面复制旅行条目并替换文件名。
// kind: together = 一起去过；solo = 自己去过。
window.MEMORIES = [
 {kind:'together',id:'hawaii-2027',title:'',place:'🇺🇸 夏威夷',date:'2027-01-06',dateEnd:'2027-01-11',planned:true,cover:'media/trip-placeholder.svg',story:'行程已标记，照片和视频可以之后添加。',media:[]},
 {kind:'together',id:'orlando-2027',title:'',place:'🇺🇸 奥兰多',date:'2027-01-02',dateEnd:'2027-01-06',planned:true,cover:'media/trip-placeholder.svg',story:'行程已标记，照片和视频可以之后添加。',media:[]},
 {kind:'together',id:'washington-2026',title:'',place:'🇺🇸 华盛顿',date:'2026-12-30',dateEnd:'2027-01-02',planned:true,cover:'media/trip-placeholder.svg',story:'行程已标记，照片和视频可以之后添加。',media:[]},
 {kind:'together',id:'philadelphia-2026',title:'',place:'🇺🇸 费城',date:'2026-12-29',dateEnd:'2026-12-30',planned:true,cover:'media/trip-placeholder.svg',story:'行程已标记，照片和视频可以之后添加。',media:[]},
 {kind:'together',id:'new-york-2026',title:'',place:'🇺🇸 纽约',date:'2026-10-26',dateEnd:'2026-10-29',planned:true,cover:'media/trip-placeholder.svg',story:'行程已标记，照片和视频可以之后添加。',media:[]},
 {kind:'together',id:'boston-2026',title:'',place:'🇺🇸 波士顿',date:'2026-10-24',dateEnd:'2026-10-26',planned:true,cover:'media/trip-placeholder.svg',story:'行程已标记，照片和视频可以之后添加。',media:[]},
 {kind:'together',category:'daily',id:'beijing-26-summer',title:'26夏',place:'🇨🇳 北京/沈阳',date:'2026-07-01',hideDate:true,cover:'media/optimized/cards/bd7933e37270.jpg?v=2',story:'',media:[
  {type:'image',src:'media/optimized/gallery/ae78b8a50af5.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/a2a31ca6d91f.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/e5b6dfd3cce8.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/bd7933e37270.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/a518950477d7.jpg?v=2'}
 ]},
 {kind:'solo',id:'sydney-solo',title:'',place:'🇦🇺 悉尼',hideDate:true,cover:'media/optimized/cards/ec0c53d05395.jpg?v=2',story:'',media:[
  {type:'image',src:'media/optimized/gallery/70494effd3e7.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/395b4aa702ed.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/ec0c53d05395.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/adaf76bb28b8.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/f94a005cfd6c.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/cb5809c7f09b.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/373d9455f19f.jpg?v=2'}
 ]},
 {kind:'solo',id:'kiama-solo',title:'',place:'🇦🇺 Kiama',hideDate:true,cover:'media/optimized/cards/42423cffed3a.jpg?v=2',story:'',media:[
  {type:'image',src:'media/optimized/gallery/cf024f86adb2.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/84c2849543a6.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/b07435ed8719.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/42423cffed3a.jpg?v=2'}
 ]},
 {kind:'solo',id:'hong-kong-singapore-solo',title:'',place:'🇭🇰 香港 / 🇸🇬 新加坡',hideDate:true,cover:'media/optimized/cards/3a0f57f8bd09.jpg?v=2',story:'',media:[
  {type:'image',src:'media/optimized/gallery/1d5adfdc19dc.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/348e10f6cdfb.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/e04e386f2e6c.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/f14e4034bd41.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/3a0f57f8bd09.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/9612fef392a9.jpg?v=2'}
 ]},
 {kind:'solo',id:'taiwan-solo',title:'',place:'🇹🇼 台湾',hideDate:true,cover:'media/optimized/cards/7e0c7c9f8a1a.jpg?v=2',story:'',media:[
  {type:'image',src:'media/optimized/gallery/097f2611c306.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/d129d43e6f0d.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/7e0c7c9f8a1a.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/a2b0e81d39f5.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/8a5ee33f588f.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/5b22e321fa6b.jpg?v=2'}
 ]},
 {kind:'solo',id:'melbourne-solo',title:'',place:'🇦🇺 墨尔本',hideDate:true,cover:'media/optimized/cards/430d71dd0fa6.jpg?v=2',story:'',media:[
  {type:'image',src:'media/optimized/gallery/f12f42b40f0f.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/6a05b61a61a6.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/439757f635f4.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/107268428449.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/430d71dd0fa6.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/1ed402d7b227.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/8813ed85b234.jpg?v=2'},
  {type:'image',src:'media/optimized/gallery/3b07aa1a74e3.jpg?v=2'}
 ]}
];

// Footprint 地图地点：[经度, 纬度]。城市以中心位置标记；山梨县以甲府附近作代表点。
window.MAP_PLACES = [
 {name:'莫斯科',coordinates:[37.6173,55.7558]},
 {name:'圣彼得堡',coordinates:[30.3351,59.9343]},
 {name:'芝加哥',coordinates:[-87.6298,41.8781]},
 {name:'悉尼',albumId:'sydney-solo',coordinates:[151.2093,-33.8688]},
 {name:'Newcastle（NSW）',type:'solo',coordinates:[151.7817,-32.9283]},
 {name:'Kiama（NSW）',type:'solo',albumId:'kiama-solo',coordinates:[150.8552,-34.6683]},
 {name:'Wollongong（NSW）',type:'solo',coordinates:[150.8931,-34.4278]},
 {name:'Goulburn（NSW）',type:'solo',coordinates:[149.7206,-34.7558]},
 {name:'Wagga Wagga（NSW）',type:'solo',coordinates:[147.3689,-35.1189]},
 {name:'Hay（NSW）',type:'solo',coordinates:[144.85,-34.5]},
 {name:'Balranald（NSW）',type:'solo',coordinates:[143.5657,-34.6464]},
 {name:'Mungo National Park（NSW）',type:'solo',coordinates:[143.0266,-33.7232]},
 {name:'Wentworth（NSW）',type:'solo',coordinates:[141.9132,-34.1073]},
 {name:'Mildura（VIC）',type:'solo',coordinates:[142.1583,-34.1889]},
 {name:'Broken Hill（NSW）',type:'solo',coordinates:[141.4667,-31.95]},
 {name:'Silverton（NSW）',type:'solo',coordinates:[141.233,-31.867]},
 {name:'Wilcannia（NSW）',type:'solo',coordinates:[143.3792,-31.5569]},
 {name:'White Cliffs（NSW）',type:'solo',coordinates:[143.083,-30.833]},
 {name:'Cobar（NSW）',type:'solo',coordinates:[145.8319,-31.4997]},
 {name:'Nyngan（NSW）',type:'solo',coordinates:[147.2,-31.5667]},
 {name:'Dubbo（NSW）',type:'solo',coordinates:[148.6048,-32.243]},
 {name:'Bathurst（NSW）',type:'solo',coordinates:[149.5806,-33.4167]},
 {name:'Bilpin（NSW）',type:'solo',coordinates:[150.522,-33.4982]},
 {name:'墨尔本',albumId:'melbourne-solo',coordinates:[144.9631,-37.8136]},
 {name:'堪培拉',coordinates:[149.1300,-35.2809]},
 {name:'东京',coordinates:[139.6917,35.6895]},
 {name:'山梨县',coordinates:[138.5684,35.6639]},
 {name:'京都',coordinates:[135.7681,35.0116]},
 {name:'大阪',coordinates:[135.5023,34.6937]},
 {name:'柏林',coordinates:[13.4050,52.5200]},
 {name:'汉堡',coordinates:[9.9937,53.5511]},
 {name:'阿姆斯特丹',coordinates:[4.9041,52.3676]},
 {name:'鹿特丹',coordinates:[4.4777,51.9244]},
 {name:'巴黎',coordinates:[2.3522,48.8566]},
 {name:'香港',albumId:'hong-kong-singapore-solo',coordinates:[114.1694,22.3193]},
 {name:'台北',albumId:'taiwan-solo',coordinates:[121.5654,25.0330]},
 {name:'花莲',albumId:'taiwan-solo',coordinates:[121.6015,23.9872]},
 {name:'台南',albumId:'taiwan-solo',coordinates:[120.2270,22.9999]},
 {name:'高雄',albumId:'taiwan-solo',coordinates:[120.3014,22.6273]},
 {name:'北京',type:'together',albumId:'beijing-26-summer',coordinates:[116.4074,39.9042]},
 {name:'上海',coordinates:[121.4737,31.2304]},
 {name:'沈阳',type:'together',albumId:'beijing-26-summer',coordinates:[123.4315,41.8057]},
 {name:'大连',coordinates:[121.6147,38.9140]},
 {name:'广州',coordinates:[113.2644,23.1291]},
 {name:'深圳',coordinates:[114.0579,22.5431]},
 {name:'温州',coordinates:[120.6994,27.9943]},
 {name:'新加坡',albumId:'hong-kong-singapore-solo',coordinates:[103.8198,1.3521]},
 {name:'海口',coordinates:[110.3312,20.0311]},
 {name:'成都',coordinates:[104.0665,30.5723]}
];
