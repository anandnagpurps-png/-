let mapInstance = null;
const markersByPlantId = Object.create(null);
const TRAIL_DATA = {
 start:{lat:50.563766,lng:36.549441}, finish:{lat:50.563897,lng:36.547562},
 solid:[{lat:50.563766,lng:36.549441},{lat:50.564377,lng:36.548506},{lat:50.563897,lng:36.547562}],
 milestones:[
 {lat:50.563842,lng:36.549324,label:'1',plantId:'lavender',title:'Лаванда',category:'Полукустарник'},
 {lat:50.563919,lng:36.549207,label:'2',plantId:'reed-grass',title:'Вейник',category:'Злак'},
 {lat:50.563995,lng:36.549090,label:'3',plantId:'juniper',title:'Можжевельник',category:'Хвойный кустарник'},
 {lat:50.564072,lng:36.548974,label:'4',plantId:'dogwood',title:'Дерен белый',category:'Кустарник'},
 {lat:50.564148,lng:36.548857,label:'5',plantId:'barberry',title:'Барбарис Тунберга',category:'Кустарник'},
 {lat:50.564224,lng:36.548740,label:'6',plantId:'lilac',title:'Сирень',category:'Кустарник'},
 {lat:50.564301,lng:36.548623,label:'7',plantId:'echinacea',title:'Эхинацея',category:'Многолетник'},
 {lat:50.564377,lng:36.548506,label:'8',plantId:'iris',title:'Ирис',category:'Многолетник'},
 {lat:50.564317,lng:36.548388,label:'9',plantId:'spirea',title:'Спирея Фробели',category:'Кустарник'},
 {lat:50.564257,lng:36.548270,label:'10',plantId:'sage',title:'Шалфей',category:'Многолетник'},
 {lat:50.564197,lng:36.548152,label:'11',plantId:'hyssop',title:'Иссоп лекарственный',category:'Полукустарник'},
 {lat:50.564137,lng:36.548034,label:'12',plantId:'white-echinacea',title:'Эхинацея белая',category:'Многолетник'},
 {lat:50.564077,lng:36.547916,label:'13',plantId:'viburnum',title:'Калина обыкновенная',category:'Кустарник'},
 {lat:50.564017,lng:36.547798,label:'14',plantId:'hydrangea',title:'Гортензия метельчатая',category:'Кустарник'},
 {lat:50.563957,lng:36.547680,label:'15',plantId:'mock-orange',title:'Чубушник (жасмин)',category:'Кустарник'}
 ]};
function badge(text,kind){const el=document.createElement('div');el.className='eco3d-badge eco3d-badge-'+kind;el.textContent=text;return el;}
function pointElement(label){const el=document.createElement('div');el.className='eco3d-point';el.textContent=label;return el;}
function addTerrain(map){
 map.addSource('eco-terrain',{type:'raster-dem',tiles:['https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png'],tileSize:256,encoding:'terrarium',maxzoom:15});
 map.setTerrain({source:'eco-terrain',exaggeration:1.35});
 map.setSky({'sky-type':'atmosphere','sky-atmosphere-sun-intensity':8});
 if(map.getSource('openmaptiles')&&!map.getLayer('eco3d-buildings')){
  const label=map.getStyle().layers.find(layer=>layer.type==='symbol');
  map.addLayer({id:'eco3d-buildings',source:'openmaptiles','source-layer':'building',type:'fill-extrusion',minzoom:14,
   paint:{
    'fill-extrusion-color':['interpolate',['linear'],['coalesce',['get','render_height'],['get','height'],8],0,'#d8dfd3',30,'#b8c9b5',90,'#91ad91'],
    'fill-extrusion-height':['coalesce',['get','render_height'],['get','height'],8],
    'fill-extrusion-base':['coalesce',['get','render_min_height'],['get','min_height'],0],
    'fill-extrusion-opacity':0.88}},label?label.id:undefined);
 }
}
function addRoute(map){
 map.addSource('eco-trail-route',{type:'geojson',data:{type:'Feature',properties:{},geometry:{type:'LineString',coordinates:TRAIL_DATA.solid.map(p=>[p.lng,p.lat])}}});
 map.addLayer({id:'eco-route-halo',type:'line',source:'eco-trail-route',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#fff','line-width':10,'line-opacity':.8}});
 map.addLayer({id:'eco-route-line',type:'line',source:'eco-trail-route',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#218449','line-width':5,'line-dasharray':[2,1.3]}});
 TRAIL_DATA.milestones.forEach(p=>{
  const marker=new maplibregl.Marker({element:pointElement(p.label),anchor:'center'}).setLngLat([p.lng,p.lat])
   .setPopup(new maplibregl.Popup({offset:19,maxWidth:'250px'}).setHTML('<div class="eco3d-popup"><div class="eco3d-popup-meta">ТОЧКА №'+p.label+' · '+p.category+'</div><h3>'+p.title+'</h3><button class="eco3d-popup-button" data-plant-id="'+p.plantId+'">Открыть в каталоге →</button></div>')).addTo(map);
  markersByPlantId[p.plantId]=marker;
 });
 new maplibregl.Marker({element:badge('СТАРТ','start')}).setLngLat([TRAIL_DATA.start.lng,TRAIL_DATA.start.lat]).setPopup(new maplibregl.Popup({offset:18}).setText('Начало экологической тропы')).addTo(map);
 new maplibregl.Marker({element:badge('ФИНИШ','finish')}).setLngLat([TRAIL_DATA.finish.lng,TRAIL_DATA.finish.lat]).setPopup(new maplibregl.Popup({offset:18}).setText('Конец экологической тропы')).addTo(map);
 map.on('click',e=>{const btn=e.originalEvent.target.closest('.eco3d-popup-button');if(!btn)return;const id=btn.dataset.plantId;document.querySelector('.nav-btn[data-view="view-plants"]')?.click();document.dispatchEvent(new CustomEvent('open-plant-card',{detail:{plantId:id}}));});
}
function addModeControl(map){
 const Control=class{onAdd(){this.el=document.createElement('div');this.el.className='maplibregl-ctrl maplibregl-ctrl-group eco3d-mode-control';this.btn=document.createElement('button');this.btn.type='button';this.btn.textContent='2D';this.btn.title='Переключить 2D / 3D';this.btn.onclick=()=>{const three=map.getPitch()>10;if(three){map.easeTo({pitch:0,bearing:0,duration:850});map.setTerrain(null);this.btn.textContent='3D';}else{map.setTerrain({source:'eco-terrain',exaggeration:1.35});map.easeTo({pitch:62,bearing:-18,duration:950});this.btn.textContent='2D';}};this.el.append(this.btn);return this.el;}onRemove(){this.el.remove();}};
 map.addControl(new Control(),'top-right');
}
export function initMap(){
 const container=document.getElementById('map');if(!container)return;
 if(mapInstance){setTimeout(()=>mapInstance.resize(),100);return;}
 if(typeof maplibregl==='undefined'){container.innerHTML='<div class="eco3d-error">Не удалось загрузить 3D-карту. Проверь интернет-соединение и обнови страницу.</div>';return;}
 mapInstance=new maplibregl.Map({container:'map',style:'https://tiles.openfreemap.org/styles/liberty',center:[36.5485,50.5640],zoom:18.2,pitch:62,bearing:-18,minZoom:15,maxZoom:22,maxBounds:[[36.540,50.558],[36.558,50.570]],antialias:true,attributionControl:true});
 window.mapInstance=mapInstance;
 mapInstance.addControl(new maplibregl.NavigationControl({visualizePitch:true}),'top-right');
 mapInstance.addControl(new maplibregl.FullscreenControl(),'top-right');
 mapInstance.on('load',()=>{try{addTerrain(mapInstance);}catch(err){console.warn('3D-рельеф не загрузился:',err);}addRoute(mapInstance);addModeControl(mapInstance);});
 mapInstance.on('error',e=>{if(e.error)console.warn('Ошибка слоя 3D-карты:',e.error);});
}
export function focusOnPlant(id){
 const marker=markersByPlantId[id];if(!marker||!mapInstance)return;
 const p=marker.getLngLat();mapInstance.flyTo({center:[p.lng,p.lat],zoom:20,pitch:65,bearing:-18,speed:.8,curve:1.35,essential:true});
 marker.togglePopup();
}
