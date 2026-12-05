
function mostrarFormulas() {
  if (typeof renderMathInElement !== 'function') return;

  
const contenedor = document.getElementById('bankList')
  || document.getElementById('app');
  if (!contenedor) return;

  renderMathInElement(contenedor, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '\\(', right: '\\)', display: false },
      { left: '\\[', right: '\\]', display: true },
      { left: '$', right: '$', display: false }
    ],
    throwOnError: false
  });
}
'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ready=Boolean(window.supabase&&window.SUPABASE_URL&&window.SUPABASE_ANON_KEY);
// Identificador de instalación de este navegador. No constituye identificación física infalible.
const deviceKey='academia_unsm_device_v1';
let deviceId=localStorage.getItem(deviceKey);
if(!deviceId){deviceId=crypto.randomUUID();localStorage.setItem(deviceKey,deviceId)}
const db=ready?window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_ANON_KEY):null;
async function subirImagenPregunta(archivo, carpeta) {
  if (!archivo || archivo.size === 0) return null;

  const tiposPermitidos = [
    'image/png',
    'image/jpeg',
    'image/webp'
  ];

  if (!tiposPermitidos.includes(archivo.type)) {
    throw new Error('Solo se permiten imágenes PNG, JPG o WEBP.');
  }

  if (archivo.size > 5 * 1024 * 1024) {
    throw new Error('La imagen no debe superar los 5 MB.');
  }

  if (!['enunciados', 'soluciones'].includes(carpeta)) {
    throw new Error('Carpeta de imágenes no permitida.');
  }

  const extension = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp'
  }[archivo.type];

  const nombre = `${carpeta}/${crypto.randomUUID()}.${extension}`;

  const { error } = await db.storage
    .from('soluciones-academia')
    .upload(nombre, archivo, {
      contentType: archivo.type,
      upsert: false
    });

  if (error) {
    throw new Error('No se pudo subir la imagen: ' + error.message);
  }

  return nombre;
}
// Las imágenes son privadas: se descargan con la sesión autenticada, sin enlaces públicos.
const imagenesTemporales=new Set();
function liberarImagenesPrivadas(raiz=document){
  raiz.querySelectorAll('img[data-private-object-url]').forEach(img=>{
    const url=img.dataset.privateObjectUrl;
    if(url){URL.revokeObjectURL(url);imagenesTemporales.delete(url);}
  });
}
// Diagramas esquemáticos de Geometría, semana 11 (no sustituyen el gráfico original).
let esquemasEliminados=new Set(),esquemasCargados=false;
const esquemasEliminando=new Set();
async function cargarEsquemasEliminados(){
  esquemasCargados=false;
  try{
    const {data,error}=await db.from('question_support_diagram_removals').select('question_id');
    if(error)throw error;
    esquemasEliminados=new Set((data||[]).map(x=>String(x.question_id)));
    esquemasCargados=true;
  }catch(error){
    // No mostrar esquemas cuyo estado permanente no se pudo comprobar.
    console.error('No se pudo consultar el estado de los esquemas:',error.message);
  }
}
function figuraGeometriaSemana11(q){
  if(q&&q.subject==='Álgebra'&&Number(q.week)===12&&Number(q.original_number)===7&&q.cycle==='2026-II'&&!q.exam_id){
    return '<figure style="margin:12px 0;max-width:540px"><svg viewBox="0 0 520 310" role="img" aria-label="Gráfica del ejercicio 7: curva desde x igual a menos cinco, punto abierto en y igual a dos, hasta x igual a tres, punto cerrado en y igual a cuatro; mínimo y igual a menos uno" style="display:block;width:100%;height:auto;background:#fff;border:1px solid #d5e1e8;border-radius:8px" xmlns="http://www.w3.org/2000/svg"><defs><marker id="alg7arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#333"/></marker></defs><path d="M35 220H480 M250 275V20" fill="none" stroke="#333" stroke-width="1.5" marker-end="url(#alg7arrow)"/><path d="M70 220V105H250 M410 220V45H250" fill="none" stroke="#888" stroke-dasharray="5 5"/><path d="M70 105 C115 195 145 260 195 240 C265 235 342 125 410 45" fill="none" stroke="#222" stroke-width="2.5"/><circle cx="70" cy="105" r="5.5" fill="white" stroke="#222" stroke-width="2"/><circle cx="410" cy="45" r="5.5" fill="#222"/><text x="475" y="241" font-size="17">X</text><text x="262" y="24" font-size="17">Y</text><text x="57" y="242" font-size="15">−5</text><text x="242" y="242" font-size="15">0</text><text x="401" y="242" font-size="15">3</text><text x="227" y="110" font-size="15">2</text><text x="227" y="50" font-size="15">4</text><text x="224" y="258" font-size="15">−1</text></svg></figure>';
  }
  if(!q||!q.id||!esquemasCargados||esquemasEliminados.has(String(q.id))||q.exam_id||(q.modality&&q.modality!=='CPU-UNSM')||q.subject!=='Geometría'||Number(q.week)!==11||q.cycle!=='2026-II')return '';
  const n=Number(q.original_number);
  if(!Number.isInteger(n)||n<1||n>20||n===1)return '';
  const path='geometria/semana11/ejercicio-'+String(n).padStart(2,'0')+'.svg';
  return '<figure data-support-diagram="'+esc(q.id)+'" style="margin:12px 0"><img loading="lazy" src="'+path+'" alt="Esquema de la figura geométrica del ejercicio '+n+'" style="width:auto;max-width:min(100%, 220px, 65vw);max-height:min(180px, 25vh);object-fit:contain;height:auto;border:1px solid #d5e1e8;border-radius:8px"><figcaption class="muted small">Esquema de apoyo. Comprueba los datos con el enunciado original.</figcaption>'+ (admin()?'<button type="button" class="secondary" data-remove-support-diagram="'+esc(q.id)+'" style="margin-top:8px">Eliminar esquema de apoyo</button><p class="muted small" data-support-diagram-status role="status" aria-live="polite"></p>':'')+'</figure>';
}

async function eliminarEsquemaApoyo(event){
  const boton=event.target.closest?.('[data-remove-support-diagram]');
  if(!boton||!admin()||!db)return;
  const id=boton.dataset.removeSupportDiagram;
  if(esquemasEliminando.has(id))return;
  if(!confirm('¿Eliminar permanentemente este esquema de apoyo para todos? Se conservarán la imagen original, la pregunta y la solución.'))return;
  const copias=()=>[...document.querySelectorAll('[data-support-diagram]')].filter(x=>x.dataset.supportDiagram===id);
  const estado=texto=>copias().forEach(figura=>{figura.querySelector('[data-support-diagram-status]').textContent=texto;});
  const bloquear=valor=>copias().forEach(figura=>{figura.querySelector('[data-remove-support-diagram]').disabled=valor;});
  esquemasEliminando.add(id);
  bloquear(true);estado('Eliminando esquema de apoyo...');
  try{
    const {data,error}=await db.from('question_support_diagram_removals').insert({question_id:id}).select('question_id').single();
    // Otro administrador pudo eliminarlo mientras esta pantalla estaba abierta.
    if(error&&error.code!=='23505')throw error;
    if(!error&&String(data?.question_id)!==id)throw new Error('No se pudo confirmar la eliminación.');
    esquemasEliminados.add(id);
    copias().forEach(figura=>figura.remove());
  }catch(error){
    estado('No se eliminó el esquema: '+error.message);
  }finally{
    esquemasEliminando.delete(id);bloquear(false);
  }
}

function espacioImagenPrivada(ruta,descripcion){
  if(typeof ruta!=='string'||!ruta.trim())return '';
  if(!/^(enunciados|soluciones)\/[a-zA-Z0-9_-]+\.(png|jpg|webp)$/.test(ruta))return '';
  return `<div class="private-image-box" data-private-image="${esc(ruta)}"><p class="muted small">Cargando imagen...</p><img alt="${esc(descripcion)}" style="display:none;width:auto;max-width:${ruta.startsWith('enunciados/')?'min(100%, 220px, 65vw)':'min(100%, 420px, 85vw)'};max-height:${ruta.startsWith('enunciados/')?'min(180px, 25vh)':'min(260px, 35vh)'};object-fit:contain;height:auto;border-radius:8px;margin:10px 0;cursor:zoom-in"></div>`;
}
async function cargarImagenesPrivadas(raiz=document){
  if(!db)return;
  const nodos=[...raiz.querySelectorAll('[data-private-image]')];
  await Promise.all(nodos.map(async contenedor=>{
    if(contenedor.dataset.imageLoading==='yes')return;
    contenedor.dataset.imageLoading='yes';
    const ruta=contenedor.dataset.privateImage;
    const img=contenedor.querySelector('img');
    const mensaje=contenedor.querySelector('p');
    if(!img)return;
    let url=null;
    const temporizador=setTimeout(()=>{
      if(contenedor.isConnected&&mensaje&&mensaje.isConnected){
        mensaje.textContent='La imagen está tardando demasiado. Recarga la página para reintentar.';
      }
    },12000);
    try{
      const {data,error}=await db.storage.from('soluciones-academia').download(ruta);
      if(error)throw error;
      if(!data||!data.size)throw new Error('El archivo recibido está vacío.');
      if(!contenedor.isConnected)return;
      url=URL.createObjectURL(data);
      imagenesTemporales.add(url);
      img.dataset.privateObjectUrl=url;
      const ajustarImagen=()=>{
        const solucion=ruta.startsWith('soluciones/');
        const proporcion=img.naturalWidth/Math.max(1,img.naturalHeight);
        const ancha=proporcion>=1.45;
        const extensa=proporcion>=2.1;
        const ancho=solucion?(ancha?600:320):(extensa?450:ancha?320:220);
        const alto=solucion?(ancha?340:380):(ancha?280:220);
        img.style.maxWidth='min(100%, '+ancho+'px)';
        img.style.maxHeight='min('+alto+'px, '+(solucion?55:40)+'vh)';
        img.style.width='auto';
        img.style.height='auto';
      };
      img.onload=()=>{
        ajustarImagen();
        clearTimeout(temporizador);
        if(mensaje)mensaje.remove();
      };
      img.onerror=()=>{
        clearTimeout(temporizador);
        img.style.display='none';
        if(mensaje)mensaje.textContent='No se pudo mostrar el archivo de imagen.';
      };
      img.src=url;
      img.style.display='block';
      img.tabIndex=0;
      img.setAttribute('role','button');
      img.setAttribute('aria-label',img.alt+' — ampliar imagen');
      const ampliar=()=>{
        const d=document.createElement('dialog');
        d.style.cssText='max-width:96vw;max-height:94vh;padding:12px;border:0;border-radius:8px;overflow:auto';
        const b=document.createElement('button');b.type='button';b.textContent='Cerrar ×';b.style.cssText='display:block;margin:0 0 8px auto';
        const copia=document.createElement('img');copia.src=url;copia.alt=img.alt;copia.style.cssText='display:block;width:auto;max-width:88vw;height:auto;margin:auto';
        const zoom=document.createElement('button');zoom.type='button';zoom.textContent='Ampliar detalle';zoom.style.cssText='display:block;margin:0 0 8px auto';let ampliada=false;zoom.onclick=()=>{ampliada=!ampliada;copia.style.maxWidth=ampliada?'none':'88vw';copia.style.width=ampliada?Math.max(img.naturalWidth,Math.round(d.clientWidth*1.5))+'px':'auto';zoom.textContent=ampliada?'Ajustar a pantalla':'Ampliar detalle';};d.append(b,zoom,copia);document.body.append(d);b.onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();
      };
      img.onclick=ampliar;
      img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();ampliar();}};
      if(img.complete&&img.naturalWidth>0){
        ajustarImagen();
        clearTimeout(temporizador);
        if(mensaje)mensaje.remove();
      }
    }catch(err){
      clearTimeout(temporizador);
      console.error('Error al cargar imagen privada:',ruta,err);
      if(contenedor.isConnected&&mensaje){
        mensaje.textContent='Imagen no disponible: '+(err?.message||'Comprueba el acceso al archivo');
      }
    }
  }));
}

let access=null,students=[],user=null,profile=null,questions=[],attempts=[],page='home',quiz=null,practice=null,bulkRows=[],bulkBusy=false,reviewRows=[],reviewSelected=null,reviewFilter={subject:'',week:'',topic:'',status:''};
let activityRows=[],activityLoaded=false,activityError='',activityLearningReport={summary:[],recent:[]};
let learningEntryRecordedFor=null,learningHeartbeatStarted=false;
let academicFindings=[],academicKeyAlerts=[],academicAuditLoaded=false,academicAuditError='';
let exams=[],examsError='',questionsError='',examTypeFilter='',examCycleFilter='',examActiveId='',examSession=null,examPreview=null;
let examPreviewRequest=0;
let relationItems=[],relationBusy=false,relationLoaded=false,relationError='',relationSelected=null,relationAnswers=[],relationGrade=null,relationReview=null;
let authMode='login';
let passwordRecoveryMode=/type=recovery(?:&|$)/.test(location.hash)||new URLSearchParams(location.search).has('recovery');
const passwordRecoveryRedirect='https://banco-unsm.github.io/BANCO-CPU-UNSM/?recovery=1';
let selectedModality='CPU-UNSM';
let authorizedServices=[];
let learningProgress=null,learningProgressError='';
let weeklyHistory=[],weeklyHistoryError='';
const hasService=m=>teacher()||authorizedServices.includes(m);
const modalityQuestions=()=>questions.filter(q=>q.modality===selectedModality&&hasService(q.modality));

const teacher=()=>['teacher','admin'].includes(profile?.role);
// Coincidencias exactas normalizadas en todas las modalidades, sin exponer claves.
const normalizarEnunciado=s=>String(s??'').trim().replace(/\s+/g,' ').toLowerCase();
const errorDuplicado=e=>e?.code==='23505'||/questions_unique_statement_normalized|duplicate key value|llave duplicada/i.test(e?.message||'');
async function buscarPreguntaDuplicada(enunciado){
  const texto=String(enunciado??'').trim();
  if(!texto)return null;
  const {data,error}=await db.rpc('find_duplicate_question',{p_statement:texto});
  if(error)throw new Error('No se pudo comprobar si la pregunta existe: '+error.message);
  return Array.isArray(data)?(data[0]||null):data;
}
function mensajeDuplicado(q){
  return `Esta pregunta ya existe en CachimboLab. Modalidad: ${q.modality}; materia: ${q.subject}; estado: ${q.status}. Enunciado existente: ${q.statement}`;
}
const notice=(s,bad=false)=>`<div class="card"><p ${bad?'style="color:#b45309"':''}>${esc(s)}</p></div>`;
function mostrarCarga(mensaje='Preparando tu panel académico...'){
 const app=$('app');if(!app)return;
 $('heading').textContent='Cargando CachimboLab';
 $('nav').innerHTML='';
 app.innerHTML='<div class="card" style="max-width:650px;margin-top:8px;min-height:160px;display:flex;align-items:center;gap:20px" role="status" aria-live="polite"><span class="cachimbo-spinner" aria-hidden="true"></span><div><h2 style="margin:0 0 8px">Preparando CachimboLab</h2><p class="muted" style="margin:0">'+esc(mensaje)+'</p><p class="muted small" style="margin:6px 0 0">Estamos verificando tu acceso y cargando el contenido.</p></div></div>';
}
function withStartupTimeout(promise,ms,label){
 return Promise.race([Promise.resolve(promise),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Tiempo de espera agotado: '+label)),ms))]);
}
async function init(){
 // La portada pública ya se muestra desde el HTML, sin esperar credenciales.
 if(!ready){$('app').innerHTML=notice('Falta configurar Supabase.');$('nav').innerHTML='';return;}
 // Supabase puede emitir SIGNED_IN cada vez que se vuelve a enfocar la pestaña.
 // Si la cuenta no cambió, conservar la vista y las preguntas ya descargadas.
 db.auth.onAuthStateChange((event,session)=>{
   // Restaurar el foco o renovar el token NO equivale a volver a entrar.
   // No alterar la navegación ni reiniciar un simulacro ante eventos redundantes.
   if(event==='INITIAL_SESSION'||event==='TOKEN_REFRESHED'||event==='USER_UPDATED')return;
   if(event==='SIGNED_IN' && user?.id===session?.user?.id)return;
   if(event!=='SIGNED_IN' && event!=='SIGNED_OUT' && event!=='PASSWORD_RECOVERY')return;
   setTimeout(async()=>{
     const nextUser=session?.user||null;
     if(event==='PASSWORD_RECOVERY'){
       passwordRecoveryMode=true;user=nextUser;render();return;
     }
     if(event==='SIGNED_IN' && user?.id===nextUser?.id)return;
     if(event==='SIGNED_OUT' && !user)return;
     user=nextUser;
     if(passwordRecoveryMode){render();return;}
     await refresh();
   },0);
 });
 const {data:{session}}=await withStartupTimeout(db.auth.getSession(),12000,'sesión');
 user=session?.user||null;
 if(passwordRecoveryMode){render();return;}
 try{await withStartupTimeout(refresh(),18000,'validación inicial');}
 catch(err){console.error('Inicio demorado:',err);$('app').innerHTML='<div class="card"><h2>No se pudo completar la carga</h2><p>La conexión con el banco académico está demorando demasiado.</p><p class="muted">'+esc(err.message)+'</p><button id="retryStartup">Reintentar</button></div>';$('retryStartup').onclick=()=>init();}
}
// Supabase devuelve como máximo 1 000 filas por consulta por defecto.
// Recuperamos todas las páginas para no ocultar preguntas ni romper simulacros.
async function cargarPreguntasPaginadas(){
 const columnas='id,exam_id,modality,cycle,week,subject,topic,page,original_number,statement,options,source,status,statement_image_path,solution_image_path';
 const porPagina=500,limitePaginas=80;
 const rows=[];
 for(let pagina=0;pagina<limitePaginas;pagina++){
   const desde=pagina*porPagina;
   const {data,error}=await db.from('questions').select(columnas)
     .order('created_at',{ascending:false}).order('id',{ascending:false})
     .range(desde,desde+porPagina-1);
   if(error){console.error('No se pudo cargar el banco:',error.message);return {data:rows,error:error.message};}
   rows.push(...(data||[]));
   if(!data||data.length<porPagina)return {data:rows,error:''};
 }
 return {data:rows,error:'Se alcanzó el límite de paginación. Comunica este error al administrador.'};
}
let refreshGeneration=0;
let bancoCargando=false;
async function refresh(){
 const generation=++refreshGeneration;
 bancoCargando=true;
 // No bloquear toda la interfaz durante las consultas de Supabase.
 esquemasCargados=false;esquemasEliminados=new Set();
 relationLoaded=false;relationItems=[];relationReview=null;
 profile=null;access=null;authorizedServices=[];learningProgress=null;learningProgressError='';weeklyHistory=[];weeklyHistoryError='';/* conservar el banco existente mientras se sincroniza */attempts=[];examsError='';questionsError='';
 if(user){
  const p=await db.from('profiles').select('role,name').eq('id',user.id).maybeSingle();profile=p.data;
  if(teacher()) access={status:'staff',allowed:true};
  else {
   // Primero se comprueba la suscripción: has_active_access exige una sesión ya vinculada.
   const {data:subscribed,error:subscriptionError}=await db.rpc('has_valid_subscription');
   if(subscriptionError)access={status:'setup_error',message:subscriptionError.message,allowed:false};
   else if(!subscribed)access={status:'pending',message:'Tu cuenta aún no tiene una autorización vigente. Contacta al administrador.',allowed:false};
   else {
    // Registra el navegador y la sesión de Supabase en una única operación segura.
    const {data:registered,error:deviceError}=await db.rpc('register_student_session',{p_device_token:deviceId});
    if(deviceError||!registered)access={status:'device_blocked',message:deviceError?.message||'Ya existe otra sesión autorizada. Solicita al administrador liberar el navegador anterior.',allowed:false};
    else {
     const [{data:verified,error:verifyError},{data:active,error:activeError}]=await Promise.all([
       db.rpc('verify_student_device',{p_device_token:deviceId}),db.rpc('has_active_access')
     ]);
     const allowed=verified===true&&active===true&&!verifyError&&!activeError;
     access={status:allowed?'active':'device_blocked',allowed,message:verifyError?.message||activeError?.message||'No se pudo validar esta sesión.'};
    }
   }
  }
  if(teacher()||access?.allowed){
   // Ejecutar en paralelo las consultas independientes, sin cambiar la validación de permisos.
   const servicesResponse=await db.rpc('my_authorized_services');
   authorizedServices=teacher()?['CPU-UNSM','BECA18']:(Array.isArray(servicesResponse.data)?servicesResponse.data:[]);
   if(servicesResponse.error){console.error('Servicios autorizados:',servicesResponse.error.message);authorizedServices=[];}
   // Recuperar un simulacro cronometrado antes de pintar su vista.
   restoreTimedExam();
   // Mostrar el panel autorizado sin esperar a descargar todo el banco de preguntas.
   if(window.__cachimbolabPendingPage){page=window.__cachimbolabPendingPage;window.__cachimbolabPendingPage=null;}
   render();
   const backgroundUserId=user.id;
   void (async()=>{try{
   // Cargar preguntas independientemente de estadísticas, exámenes y recursos secundarios.
   // Antes Promise.all hacía esperar al banco por 7 solicitudes y lo descartaba si una tardaba.
   const catalogo=await cargarPreguntasPaginadas();
   if(generation!==refreshGeneration||user?.id!==backgroundUserId)return;
   if(catalogo.error){
     questionsError=catalogo.error;
     if(catalogo.data?.length)questions=catalogo.data;
   }else{
     questions=catalogo.data||[];
     questionsError='';
   }
   bancoCargando=false;
   // Datos secundarios no bloquean la edición ni la lista de preguntas.
   void (async()=>{
     const settled=await Promise.allSettled([
       db.from('exams').select('id,code,title,exam_type,exam_year,cycle,exam_number,exam_date,status').order('exam_year',{ascending:false}).order('exam_number',{ascending:true}),
       db.from('attempts').select('id,submitted_at,total,correct').order('submitted_at',{ascending:false}).limit(30),
       cargarEsquemasEliminados(),loadLearningProgress(),
       hasService('CPU-UNSM')?loadWeeklyHistory():Promise.resolve(),
       hasService('BECA18')?obtenerLecturasBeca():Promise.resolve()
     ]);
     if(generation!==refreshGeneration||user?.id!==backgroundUserId)return;
     const ex=settled[0].status==='fulfilled'?settled[0].value:null;
     const attemptsResponse=settled[1].status==='fulfilled'?settled[1].value:null;
     if(attemptsResponse?.data)attempts=attemptsResponse.data;
     if(ex?.error)examsError=ex.error.message;
     else if(ex?.data)exams=ex.data;
     if(['home','cpu-panel','exams'].includes(page))render();
   })().catch(err=>console.warn('Carga de datos secundarios:',err));
   // Actualizar solo vistas de consulta; no interrumpir cuestionarios en curso.
   if(['home','cpu-panel','review','bank','manage','bulk','quality','exams'].includes(page)||(page==='quiz'&&!quiz)||(page==='practice'&&!practice)){if(page!=='review'||!reviewSelected)render();}
   }catch(err){
     if(generation!==refreshGeneration||user?.id!==backgroundUserId)return;
     console.warn('Carga secundaria:',err);
     bancoCargando=false;
     questionsError='La información académica está tardando. Vuelve a intentar si no aparece.';
     if(['home','cpu-panel','review','bank','manage','bulk','quality','exams'].includes(page)){if(page!=='review'||!reviewSelected)render();}
   }})();
  }
 }
 if(user&&profile?.role==='student'&&access?.allowed){
  if(learningEntryRecordedFor!==user.id){learningEntryRecordedFor=user.id;recordLearningEvent('entry');}
  startLearningHeartbeat();
 }
 render();
 if(quiz?.deadlineAt&&!quiz.result&&quizRemaining()===0)submitQuizTimed();
}
let psicologiaSemanaSeleccionada=null;
let bibliotecaLeccionesVista=false;
function psicologiaPilotoPage(){
 const semana=psicologiaSemanaSeleccionada;
 const temas={1:'Definición, ramas y métodos de la Psicología',2:'Historia de la Psicología y proceso de socialización',3:'Bases biológicas del comportamiento',4:'Etapas del desarrollo humano y desarrollo psicosexual',5:'Sensación y percepción',6:'Atención, concentración y memoria',7:'El proceso cognoscitivo',8:'Inteligencia',9:'Emociones y sentimientos',10:'Repaso de las semanas 6 a 9',11:'Motivación',12:'Aprendizaje',13:'Personalidad',14:'Temperamento y carácter',15:'Alteraciones de la personalidad',16:'Repaso de las semanas 11 a 15'};
 const botones=Array.from({length:16},(_,i)=>{
  const n=i+1,disponible=true,activo=n===semana,repaso=n===10||n===16;
  return `<button type="button" data-psico-semana="${n}" ${disponible?'':'disabled title="Lección en preparación"'} aria-pressed="${activo}" style="min-height:68px;border-radius:13px;padding:12px 8px;border:2px solid ${activo?'#087f79':repaso?'#8ccfc7':'#d4e3ef'};background:${activo?'#e2f6f0':repaso?'#eaf8f5':disponible?'#f2f8ff':'#f5f6f8'};color:${disponible?'#173c58':'#8493a1'};font-weight:750;cursor:${disponible?'pointer':'not-allowed'};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px">Semana ${n}<small style="font-size:11px;font-weight:500">${repaso?'Ver repaso':'Ver lección'}</small></button>`;
 }).join('');
 return `<div class="card"><h2>Vista previa · Psicología</h2><p class="muted">Selecciona una semana para estudiar su lección completa, desde la teoría hasta el punto 8. Las semanas 10 y 16 son de repaso; las preguntas de la separata están en el punto 8 cuando se encuentran publicadas. Las lecciones están disponibles para los estudiantes autorizados.</p><div role="group" aria-label="Seleccionar semana de Psicología" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:10px;margin:18px 0 24px">${botones}</div>${semana?`<h3 style="margin-bottom:5px">Semana ${semana}: ${temas[semana]}</h3><p class="muted">Explora la teoría, comprueba lo aprendido y desarrolla la práctica de la semana.</p><iframe title="Psicología, lección semana ${semana}" src="pilotos/psicologia-semana-${semana}.html?v=36" style="display:block;width:100%;height:78vh;min-height:540px;border:1px solid #d9e5f0;border-radius:12px;background:white" loading="lazy" sandbox="allow-scripts"></iframe>${psicologiaSemanasConPreguntas.has(semana)?'':`<p><button type="button" class="secondary" id="psicoGoPractice" data-lesson-week="${semana}">✏️ Practicar preguntas de esta semana</button></p>`}<p><a href="pilotos/psicologia-semana-${semana}.html?v=36" target="_blank" rel="noopener">Abrir semana ${semana} en pantalla completa</a></p>`:`<p class="muted" style="padding:18px 0">Elige una semana disponible para abrir su lección.</p>`}</div>`;
}
const psicologiaSemanasConPreguntas=new Set([6,7,8,9,11,12,13,14,15]);
let psicologiaPruebaRequest=0;
async function enviarPracticaPsicologia(iframe,semana){
 if(!admin()||!db||!psicologiaSemanasConPreguntas.has(semana)||!iframe?.contentWindow)return;
 const request=++psicologiaPruebaRequest;
 const send=payload=>{if(request===psicologiaPruebaRequest&&iframe.isConnected&&iframe.contentWindow)iframe.contentWindow.postMessage({type:'cachimbolab-psico-questions',week:semana,...payload},'*')};
 try{
  const {data,error}=await db.from('questions').select('id,week,subject,original_number,statement,options').eq('modality','CPU-UNSM').eq('subject','Psicología').eq('week',semana).eq('status','published').order('original_number',{ascending:true}).limit(50);
  if(error)throw error;
  if(!data?.length){send({questions:[]});return}
  const full=[];for(let i=0;i<data.length;i+=5){
   const group=await Promise.all(data.slice(i,i+5).map(async q=>{
    const {data:detail,error:e}=await db.rpc('get_question_for_review',{p_question_id:q.id});
    if(e||!detail)return null;
    return {id:q.id,original_number:q.original_number,statement:q.statement,options:q.options,correct_index:detail.correct_index,explanation:detail.explanation};
   }));
   full.push(...group.filter(Boolean));
   if(request!==psicologiaPruebaRequest)return;
  }
  if(!full.length)throw new Error('No se pudieron consultar las claves de las preguntas oficiales.');
  send({questions:full});
 }catch(e){send({error:'No se pudo cargar la práctica oficial: '+(e?.message||'Error de conexión')})}
}
let culturaPracticaRequest=0;
async function enviarPracticaCultura(iframe,semana){
 if(!admin()||!db||!iframe?.contentWindow)return;
 const request=++culturaPracticaRequest;
 const send=payload=>{if(request===culturaPracticaRequest&&iframe.isConnected&&iframe.contentWindow)iframe.contentWindow.postMessage({type:'cachimbolab-cultura-questions',week:semana,...payload},'*')};
 try{
  const {data,error}=await db.from('questions').select('id,week,subject,original_number,statement,options').eq('modality','CPU-UNSM').eq('subject','Cultura General').eq('week',semana).eq('status','published').order('original_number',{ascending:true}).limit(50);
  if(error)throw error;
  if(!data?.length){send({questions:[]});return}
  const full=[];
  for(let i=0;i<data.length;i+=5){
   const group=await Promise.all(data.slice(i,i+5).map(async q=>{
    const {data:detail,error:e}=await db.rpc('get_question_for_review',{p_question_id:q.id});
    if(e||!detail)return null;
    return {id:q.id,original_number:q.original_number,statement:q.statement,options:q.options,correct_index:detail.correct_index,explanation:detail.explanation};
   }));
   full.push(...group.filter(Boolean));
   if(request!==culturaPracticaRequest)return;
  }
  if(full.length!==data.length)throw new Error('Algunas claves no se pudieron recuperar.');
  send({questions:full});
 }catch(e){send({error:'No se pudo cargar la práctica CPU: '+(e?.message||'Error de conexión')})}
}
function bindCulturaPractica(){
 if(page!=='biblioteca'||!admin()||bibliotecaLeccionesVista||typeof bibCursoPreparacion==='undefined'||bibCursoPreparacion!=='Cultura General'||![9,11,12,13].includes(bibSemanaPreparacion))return;
 const semana=bibSemanaPreparacion;
 const iframe=document.querySelector('iframe[title="Cultura General semana '+semana+'"]');
 if(!iframe)return;
 const onReady=e=>{if(e.source!==iframe.contentWindow||e.data?.type!=='cachimbolab-cultura-ready'||Number(e.data.week)!==semana)return;window.removeEventListener('message',onReady);enviarPracticaCultura(iframe,semana)};
 window.addEventListener('message',onReady);
 iframe.addEventListener('load',()=>{if(iframe.isConnected)setTimeout(()=>{if(iframe.isConnected)enviarPracticaCultura(iframe,semana)},300)},{once:true});
}
let verbalPracticaRequest=0;
async function enviarPracticaVerbal(iframe,semana){
 if(!admin()||!db||!iframe?.contentWindow)return;
 const request=++verbalPracticaRequest;
 const send=payload=>{if(request===verbalPracticaRequest&&iframe.isConnected&&iframe.contentWindow)iframe.contentWindow.postMessage({type:'cachimbolab-verbal-questions',week:semana,...payload},'*')};
 try{
  const {data,error}=await db.from('questions').select('id,week,subject,original_number,statement,options').eq('modality','CPU-UNSM').eq('subject','Razonamiento Verbal').eq('week',semana).eq('status','published').order('original_number',{ascending:true}).limit(200);
  if(error)throw error;
  if(!data?.length){send({questions:[]});return}
  const full=[];
  for(let i=0;i<data.length;i+=5){
   const group=await Promise.all(data.slice(i,i+5).map(async q=>{
    const {data:detail,error:e}=await db.rpc('get_question_for_review',{p_question_id:q.id});
    if(e||!detail)return null;
    return {id:q.id,original_number:q.original_number,statement:q.statement,options:q.options,correct_index:detail.correct_index,explanation:detail.explanation};
   }));
   full.push(...group.filter(Boolean));
   if(request!==verbalPracticaRequest)return;
   if(i===0)send({questions:full,total:data.length,append:false,complete:false});
   else send({questions:group.filter(Boolean),total:data.length,append:true,complete:i+5>=data.length});
  }
  if(full.length!==data.length)throw new Error('Algunas claves no se pudieron recuperar.');
 }catch(e){send({error:'No se pudo cargar la práctica CPU: '+(e?.message||'Error de conexión')})}
}
function bindVerbalPractica(){
 if(page!=='biblioteca'||!admin()||bibliotecaLeccionesVista||typeof bibCursoPreparacion==='undefined'||bibCursoPreparacion!=='Razonamiento Verbal'||![1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16].includes(bibSemanaPreparacion))return;
 const semana=bibSemanaPreparacion;
 const iframe=document.querySelector('iframe[title="Razonamiento Verbal semana '+semana+'"]');
 if(!iframe)return;
 let started=false;
 const start=()=>{if(started||!iframe.isConnected)return;started=true;enviarPracticaVerbal(iframe,semana)};
 const onReady=e=>{if(e.source!==iframe.contentWindow||e.data?.type!=='cachimbolab-verbal-ready'||Number(e.data.week)!==semana)return;window.removeEventListener('message',onReady);start()};
 window.addEventListener('message',onReady);
 iframe.addEventListener('load',()=>{if(iframe.isConnected)setTimeout(start,300)},{once:true});
}
const nuevosCursosPractica={'aritmetica':'Aritmética','razonamiento-matematico':'Razonamiento Matemático','algebra':'Álgebra','historia':'Historia','geografia':'Geografía','lenguaje':'Lenguaje y Literatura','filosofia':'Filosofía','economia':'Economía'};
let nuevasPracticasRequest=0;
async function enviarPracticaNueva(iframe,semana,course){
 if(!admin()||!db||!iframe?.contentWindow||!nuevosCursosPractica[course]||semana<1||semana>16)return;
 const request=++nuevasPracticasRequest,subject=nuevosCursosPractica[course];
 const send=payload=>{
  if(request===nuevasPracticasRequest&&iframe.isConnected&&iframe.contentWindow)
    iframe.contentWindow.postMessage({type:'cachimbolab-nuevos-questions',course,week:semana,...payload},window.location.origin);
 };
 try{
  const {data,error}=await db.from('questions')
   .select('id,week,subject,original_number,statement,options')
   .eq('modality','CPU-UNSM').eq('subject',subject)
   .eq('week',semana).eq('status','published')
   .order('original_number',{ascending:true}).limit(250);
  if(error)throw error;
  if(!data?.length){send({questions:[],total:0,complete:true});return;}
  let sent=0;
  for(let i=0;i<data.length;i+=5){
   const group=await Promise.all(data.slice(i,i+5).map(async q=>{
    const {data:detail,error:e}=await db.rpc('get_question_for_review',{p_question_id:q.id});
    if(e||!detail)return null;
    const index=Number(detail.correct_index);
    if(!Number.isInteger(index)||index<0||!Array.isArray(q.options)||index>=q.options.length)return null;
    return {id:q.id,original_number:q.original_number,statement:q.statement,
      options:q.options,correct_index:index,explanation:detail.explanation};
   }));
   if(request!==nuevasPracticasRequest)return;
   if(group.some(x=>!x))throw new Error('El banco contiene una clave no verificable. Se requiere revisión académica.');
   sent+=group.length;
   send({questions:group,total:data.length,append:i>0,complete:sent===data.length});
  }
 }catch(e){send({error:'No se pudo cargar la separata: '+(e?.message||'Error de conexión')});}
}
function bindPracticaNuevosCursos(){
 if(page!=='biblioteca'||!admin()||bibliotecaLeccionesVista||
  typeof bibCursoPreparacion==='undefined'||!bibCursoPreparacion||
  !Number.isInteger(bibSemanaPreparacion))return;
 const course=Object.keys(nuevosCursosPractica).find(c=>nuevosCursosPractica[c]===bibCursoPreparacion);
 if(!course)return;
 const week=bibSemanaPreparacion,iframe=document.querySelector('iframe[title="'+bibCursoPreparacion+' semana '+week+'"]');
 if(!iframe)return;
 let started=false;
 const start=()=>{if(started||!iframe.isConnected)return;started=true;enviarPracticaNueva(iframe,week,course)};
 const onReady=e=>{
  if(e.origin!==window.location.origin||e.source!==iframe.contentWindow||
   e.data?.type!=='cachimbolab-nuevos-ready'||e.data.course!==course||Number(e.data.week)!==week)return;
  window.removeEventListener('message',onReady);start();
 };
 window.addEventListener('message',onReady);
 iframe.addEventListener('load',()=>{if(iframe.isConnected)setTimeout(start,300)},{once:true});
}

// Responde también cuando la lección termina de inicializarse después del render.
window.addEventListener('message',e=>{
 if(e.origin!==window.location.origin||e.data?.type!=='cachimbolab-nuevos-ready'||!admin()||!db)return;
 const course=e.data.course,week=Number(e.data.week);
 if(!nuevosCursosPractica[course]||week<1||week>16)return;
 const iframe=Array.from(document.querySelectorAll('iframe')).find(f=>f.contentWindow===e.source);
 if(!iframe||!iframe.isConnected)return;
 enviarPracticaNueva(iframe,week,course);
});

let civicaPracticaRequest=0;
async function enviarPracticaCivica(iframe,semana){
 if(!admin()||!db||!iframe?.contentWindow||![11,12,13].includes(semana))return;
 const request=++civicaPracticaRequest;
 const send=payload=>{
  if(request===civicaPracticaRequest&&iframe.isConnected&&iframe.contentWindow){
   iframe.contentWindow.postMessage({type:'cachimbolab-civica-questions',week:semana,...payload},window.location.origin);
  }
 };
 try{
  const {data,error}=await db.from('questions')
   .select('id,week,subject,original_number,statement,options')
   .eq('modality','CPU-UNSM').eq('subject','Educación Cívica')
   .eq('week',semana).eq('status','published')
   .order('original_number',{ascending:true}).limit(200);
  if(error)throw error;
  if(!data?.length){send({questions:[],total:0,complete:true});return}
  let sent=0;
  for(let i=0;i<data.length;i+=5){
   const group=await Promise.all(data.slice(i,i+5).map(async q=>{
    const {data:detail,error:e}=await db.rpc('get_question_for_review',{p_question_id:q.id});
    if(e||!detail)return null;
    const key=Number(detail.correct_index);
    if(!Number.isInteger(key)||key<0||key>=q.options.length)return null;
    return {id:q.id,original_number:q.original_number,statement:q.statement,
     options:q.options,correct_index:key,explanation:detail.explanation};
   }));
   if(request!==civicaPracticaRequest)return;
   if(group.some(x=>!x))throw new Error('Hay preguntas publicadas sin clave verificable. Revisa el banco académico.');
   const batch=group.filter(Boolean);
   sent+=batch.length;
   send({questions:batch,total:data.length,append:i>0,complete:sent===data.length});
  }
 }catch(e){send({error:'No se pudo cargar la práctica CPU: '+(e?.message||'Error de conexión')})}
}
function bindCivicaPractica(){
 if(page!=='biblioteca'||!admin()||bibliotecaLeccionesVista||
    typeof bibCursoPreparacion==='undefined'||bibCursoPreparacion!=='Educación Cívica'||
    ![11,12,13].includes(bibSemanaPreparacion))return;
 const semana=bibSemanaPreparacion;
 const iframe=document.querySelector('iframe[title="Educación Cívica semana '+semana+'"]');
 if(!iframe)return;
 let started=false;
 const start=()=>{if(started||!iframe.isConnected)return;started=true;enviarPracticaCivica(iframe,semana)};
 const onReady=e=>{
  if(e.origin!==window.location.origin||e.source!==iframe.contentWindow||
     e.data?.type!=='cachimbolab-civica-ready'||Number(e.data.week)!==semana)return;
  window.removeEventListener('message',onReady);start();
 };
 window.addEventListener('message',onReady);
 iframe.addEventListener('load',()=>{if(iframe.isConnected)setTimeout(start,300)},{once:true});
}
let studentLibraryCleanup=null;
function bindStudentLibraryPractice(){
 if(studentLibraryCleanup){studentLibraryCleanup();studentLibraryCleanup=null}
 if(!(['biblioteca','psicologia_piloto'].includes(page))||!user||!db||!(teacher()||access?.allowed))return;
 const subjects={'Razonamiento Verbal':'Razonamiento Verbal','Cultura General':'Cultura General',
  'Educación Cívica':'Educación Cívica','Historia':'Historia','Geografía':'Geografía',
  'Lenguaje y Literatura':'Lenguaje y Literatura','Filosofía':'Filosofía','Economía':'Economía','Álgebra':'Álgebra',
  'Psicología':'Psicología','Aritmética':'Aritmética','Razonamiento Matemático':'Razonamiento Matemático','Trigonometría':'Trigonometría','Geometría':'Geometría','Física':'Física','Química':'Química','Biología':'Biología'};
 const psicoLesson=page==='psicologia_piloto'||bibliotecaLeccionesVista;
 const subject=psicoLesson?'Psicología':bibCursoPreparacion;
 const week=psicoLesson?psicologiaSemanaSeleccionada:bibSemanaPreparacion;
 if(!subjects[subject]||!Number.isInteger(week)||week<1||week>16)return;
 const iframe=psicoLesson?
  document.querySelector('iframe[title^="Psicología, lección semana"]'):
  (document.querySelector('iframe[title="'+subject+' semana '+week+'"]')||
   document.querySelector('iframe[title="Práctica CPU · '+subject+' semana '+week+'"]'));
 if(!iframe)return;
 const type={'Razonamiento Verbal':'cachimbolab-verbal','Cultura General':'cachimbolab-cultura',
  'Educación Cívica':'cachimbolab-civica','Psicología':'cachimbolab-psico'}[subject]||'cachimbolab-nuevos';
 const slug={'Historia':'historia','Geografía':'geografia','Lenguaje y Literatura':'lenguaje',
  'Filosofía':'filosofia','Economía':'economia','Álgebra':'algebra','Aritmética':'aritmetica','Razonamiento Matemático':'razonamiento-matematico','Trigonometría':'trigonometria','Geometría':'geometria','Física':'fisica','Química':'quimica','Biología':'biologia'}[subject];
 let started=false,active=true;
 const permitted=new Set();
 const send=(kind,extra)=>{if(!active||!iframe.isConnected||!iframe.contentWindow)return;
  iframe.contentWindow.postMessage({type:kind,week,...(slug?{course:slug}:{}),...extra},'*');
 };
 const start=async()=>{
  if(started||!active||!iframe.isConnected)return;
  started=true;
  try{
   const {data,error}=await db.from('questions')
    .select('id,week,subject,original_number,statement,options')
    .eq('modality','CPU-UNSM').eq('status','published')
    .eq('subject',subject).eq('week',week).is('exam_id',null)
    .order('original_number',{ascending:true}).limit(250);
   if(!active)return;
   if(error)throw error;
   const questions=(data||[]).filter(q=>Array.isArray(q.options)&&q.options.length>=2)
    .map(q=>({id:q.id,original_number:q.original_number,statement:q.statement,
     options:q.options,secure:true}));
   questions.forEach(q=>permitted.add(q.id));
   send(type+'-questions',{questions,total:questions.length,complete:true});
  }catch(e){send(type+'-questions',{error:'No se pudo cargar la práctica: '+(e?.message||'Error de acceso')});}
 };
 const onMessage=async e=>{
  if(!active||e.source!==iframe.contentWindow||!e.data||typeof e.data!=='object')return;
  if(e.data.type===type+'-ready'&&Number(e.data.week)===week){start();return;}
  if(e.data.type!=='cachimbolab-library-check')return;
  const id=e.data.question_id,selected=Number(e.data.selected_index);
  if(!permitted.has(id)||!Number.isInteger(selected)||selected<0||selected>4)return;
  try{
   const result=await Promise.race([
    db.rpc('check_practice_answer',{p_question_id:id,p_selected_index:selected}),
    new Promise((_,reject)=>setTimeout(()=>reject(new Error('La verificación tardó demasiado. Comprueba tu conexión y vuelve a intentarlo.')),12000))
   ]);
   if(!active)return;
   if(result.error)throw result.error;
   const detail=Array.isArray(result.data)?result.data[0]:result.data;
   if(!detail||!Number.isInteger(Number(detail.correct_index)))throw new Error('La clave de esta pregunta no está disponible.');
   send('cachimbolab-library-result',{question_id:id,correct_index:Number(detail.correct_index),explanation:detail.explanation||''});
  }catch(error){
   if(active)send('cachimbolab-library-result',{question_id:id,error:error?.message||'Error al verificar. Inténtalo nuevamente.'});
  }
 };
 window.addEventListener('message',onMessage);
 iframe.addEventListener('load',()=>{if(active)setTimeout(start,200)},{once:true});
 studentLibraryCleanup=()=>{active=false;window.removeEventListener('message',onMessage)};
}
function bindPsicologiaPiloto(){
 if(!(page==='psicologia_piloto'||(page==='biblioteca'&&bibliotecaLeccionesVista)))return;
 const iframe=document.querySelector('iframe[title^="Psicología, lección semana"]');
 const semana=psicologiaSemanaSeleccionada;

 $('psicoGoPractice')?.addEventListener('click',()=>openCPUPracticeForLesson('Psicología',psicologiaSemanaSeleccionada));
 document.querySelectorAll('[data-psico-semana]').forEach(b=>b.addEventListener('click',()=>{
  if(b.disabled)return;
  const n=Number(b.dataset.psicoSemana);
  if(!Number.isInteger(n)||n<1||n>16)return;
  psicologiaSemanaSeleccionada=n;
  rememberCPUStudy('Psicología',n);
  render();
 }));
}
function render(){
 if(passwordRecoveryMode){
   $('nav').innerHTML='';$('heading').textContent='Recuperar contraseña';$('account').innerHTML='';
   liberarImagenesPrivadas($('app'));
   $('app').innerHTML=recoveryPasswordPage();bindPasswordRecovery();return;
 }
 const allowed=teacher()||access?.allowed;
 // Enlace directo desde las lecciones: conserva materia y semana sin requerir rol administrador.
 if(allowed && user && !window.__cpuLessonDeepLinkHandled){
  const params=new URLSearchParams(window.location.search);
  const targetWeek=Number(params.get('cpu_week'));
  const targetSubject=params.get('cpu_subject');
  if(params.get('cpu_action')==='practice'&&targetSubject==='Psicología'&&Number.isInteger(targetWeek)&&targetWeek>=1&&targetWeek<=16&&hasService('CPU-UNSM')){
   window.__cpuLessonDeepLinkHandled=true;
   selectedModality='CPU-UNSM';cpuPreferredPracticeSubject='Psicología';cpuPreferredPracticeWeek=targetWeek;
   quiz=null;practice=null;page='practice';
   params.delete('cpu_action');params.delete('cpu_week');params.delete('cpu_subject');
   history.replaceState(null,'',window.location.pathname+(params.toString()?'?'+params:'')+window.location.hash);
  }
 }
 const pages=user?(allowed?(teacher()?
 [['home','Inicio'],...(hasService('CPU-UNSM')?[['cpu-panel','🎓 Mi preparación CPU']]:[]),['practice','📚 Estudia y practica'],['biblioteca','📖 Biblioteca de estudio'],...(admin()?[['bank','Banco de preguntas (administración)']]:[]),...(hasService('CPU-UNSM')?[['weekly','🏆 Reto semanal']]:[]),['quiz','Simulacros'],['results','Mis resultados'],['progress','Mi progreso'],['mistakes','Mis errores'],['manage','Registrar pregunta'],['bulk','Carga masiva'],['review','Revisión y publicación'],...(admin()?[['students','Control de alumnos'],['activity','Seguimiento de estudiantes'],...(acceleratedOwner()?[['accelerated2027','🔒 Ciclo Acelerado 2027']]:[]),['quality','Auditoría académica'],['exams','Exámenes de admisión · Administración']]:[])]:[
 ['home','Inicio'],...(hasService('CPU-UNSM')?[['cpu-panel','🎓 Mi preparación CPU'],['biblioteca','📖 Aprender']]:[]),
 ['practice','✏️ Practicar'],['quiz','📝 Simulacros'],['progress','📊 Mi progreso'],
 ...(page==='mistakes'?[['mistakes','Mis errores']]:[]),
 ...(page==='results'?[['results','Mis resultados']]:[]),
 ...(page==='weekly'?[['weekly','Reto semanal']]:[])
 ]):[['access','Mi acceso']]):[];
 if(page==='bank'&&!admin())page='practice';
 
 if(page==='psicologia_piloto')page=admin()?'biblioteca':'home';
 if(page==='exams'&&!admin())page='home';
 if(!pages.some(([id])=>id===page))page=allowed?'home':'access';
 $('nav').innerHTML=pages.map(([id,name])=>`<button data-page="${id}" class="${page===id?'active':''}" ${id==='exams'&&!admin()?'disabled title="Se habilitará cuando se publiquen los exámenes de admisión" aria-label="Exámenes de admisión, próximamente" style="opacity:.58;cursor:not-allowed"':''}>${name}</button>`).join('');
 document.querySelectorAll('[data-page]').forEach(x=>x.onclick=()=>{
  if(x.disabled)return;
  // Solo impedir abandonar un examen activo mientras el ESTUDIANTE lo está rindiendo.
  // Un simulacro guardado no debe bloquear al administrador desde Inicio.
  const examStudentActive=!teacher()&&page==='quiz'&&quiz?.deadlineAt&&!quiz.result&&quizRemaining()>0;
  if(examStudentActive){alert('Hay un examen cronometrado en curso. Entrégalo antes de salir.');return;}
  // Para docentes y administradores, descartar cualquier simulacro de prueba abandonado
  // y evitar que se restaure automáticamente desde el navegador.
  if(teacher()&&quiz?.deadlineAt&&!quiz.result)clearTimedExam();
  page=x.dataset.page;quiz=null;practice=null;examSession=null;if(page==='practice'){cpuPreferredPracticeSubject='';cpuPreferredPracticeWeek=null;}render();if(page==='biblioteca'&&typeof bibLoad==='function')bibLoad();
 });
 $('heading').textContent=({home:'Panel principal','cpu-panel':'Mi preparación CPU-UNSM',bank:'Banco de preguntas · Administración',exams:'Exámenes de admisión',weekly:'Reto semanal',quiz:'Simulacros',practice:'Estudia y practica',results:'Resultados',progress:'Mi progreso',mistakes:'Mis errores',manage:'Panel docente',bulk:'Carga masiva de preguntas',review:'Revisión y publicación',access:'Estado de acceso',students:'Administración de alumnos',activity:'Seguimiento de estudiantes',accelerated2027:'Ciclo Acelerado 2027 · Preparación privada',quality:'Auditoría académica',biblioteca:'Biblioteca de estudio',psicologia_piloto:'Vista previa · Psicología'})[page];
 $('account').innerHTML=user?`<span class="muted small">${esc(user.email)} · ${admin()?'Administrador':teacher()?'Docente':'Estudiante'}</span> <button class="secondary" id="logout">Salir</button>`:'';
 if(user)$('logout').onclick=()=>db.auth.signOut();
  liberarImagenesPrivadas($('app'));
 $('app').innerHTML=!user?login():!allowed?accessPage():({home,'cpu-panel':cpuDashboardPage,bank,exams:examsPage,weekly:weeklyPage,quiz:quizPage,practice:practicePage,results,progress:progressPage,mistakes:mistakesPage,manage,bulk:bulkPage,review:reviewPage,students:studentsPage,activity:activityPage,accelerated2027:acceleratedPage,quality:academicQualityPage,psicologia_piloto:psicologiaPilotoPage,biblioteca:(bibliotecaLeccionesVista?()=>'<div class="card"><button type="button" class="secondary" id="bibVolverLecciones">← Volver a Biblioteca de estudio</button></div>'+psicologiaPilotoPage():(typeof bibPage==='function'?bibPage:()=>notice('Biblioteca temporalmente no disponible. Actualiza la página para cargar el módulo.')))})[page]();
 bind();
 bindProgress();
 bindCPUDashboard();
 if(page==='practice'&&$('practiceSubject')){
  if(cpuPreferredPracticeSubject) $('practiceSubject').value=cpuPreferredPracticeSubject;
  if(cpuPreferredPracticeWeek!=null&&$('practiceWeek')) $('practiceWeek').value=String(cpuPreferredPracticeWeek);
  cpuPreferredPracticeSubject='';cpuPreferredPracticeWeek=null;
  const saveSelection=()=>{const subject=$('practiceSubject')?.value;const week=Number($('practiceWeek')?.value);if(selectedModality==='CPU-UNSM'&&subject&&Number.isInteger(week)&&week>=1&&week<=16)rememberCPUStudy(subject,week)};
  $('practiceSubject')?.addEventListener('change',saveSelection);
  $('practiceWeek')?.addEventListener('change',saveSelection);
 }
 if(page==='accelerated2027')loadAcceleratedPlan();
 bindAcademicQuality();
 bindPsicologiaPiloto();
 bindCulturaPractica();
 bindVerbalPractica();
 bindCivicaPractica();
 // La práctica de cursos nuevos se enlaza por mensaje ready del iframe.
 bindStudentLibraryPractice();
 if(typeof bibBind==='function'&&!bibliotecaLeccionesVista)bibBind();
 $('bibAbrirPsicologia')?.addEventListener('click',()=>{bibliotecaLeccionesVista=true;psicologiaSemanaSeleccionada=null;render()});
 $('bibVolverLecciones')?.addEventListener('click',()=>{bibliotecaLeccionesVista=false;psicologiaSemanaSeleccionada=null;render()});
 bindWeeklyChallenge();
 mostrarFormulas();
 // Carga imágenes privadas visibles después de dibujar cada pantalla.
 cargarImagenesPrivadas($('app'));
 cargarImagenesEspecialesBeca($('app'));
}
function accessPage(){
 const status=access?.status==='pending'?'Pendiente de autorización':access?.status==='suspended'?'Cuenta suspendida':access?.status==='device_blocked'?'Dispositivo no autorizado':access?.status==='setup_error'?'Actualización pendiente en Supabase':'Suscripción vencida';
 return `<div class="card"><h2>${esc(status)}</h2><p>El administrador debe confirmar tu pago y habilitar tu acceso. No se realizan cobros en esta página.</p><p class="muted">${esc(access?.message||'Si ya pagaste, contacta al administrador. Si cambiaste de equipo, solicita liberar el dispositivo anterior.')}</p>${access?.expires_at?`<p>Vencimiento: ${esc(new Date(access.expires_at).toLocaleString('es-PE'))}</p>`:''}<button id="reloadAccess">Actualizar mi estado</button></div>`;
}

let cpuAuditSubjectFilter='';
function academicQualityPage(){
 if(!admin())return notice('Auditoría reservada a la administradora.',true);
 const pending=academicKeyAlerts.filter(x=>x.status==='pending');
 const reviewed=academicKeyAlerts.filter(x=>x.status==='reviewed');
 const cpuFindings=academicFindings.filter(x=>x.modality==='CPU-UNSM');
 const cpuPending=pending.filter(x=>x.modality==='CPU-UNSM');
 const cpuReviewed=reviewed.filter(x=>x.modality==='CPU-UNSM');
 const auditSubjects=[...new Set([...cpuFindings,...cpuPending,...cpuReviewed].map(x=>x.subject).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'));
 const filteredFindings=cpuFindings.filter(x=>!cpuAuditSubjectFilter||x.subject===cpuAuditSubjectFilter);
 const filteredPending=cpuPending.filter(x=>!cpuAuditSubjectFilter||x.subject===cpuAuditSubjectFilter);
 const filteredReviewed=cpuReviewed.filter(x=>!cpuAuditSubjectFilter||x.subject===cpuAuditSubjectFilter);
 const subjectCounts=new Map();
 for(const row of cpuFindings){const subject=row.subject||'Sin materia';const item=subjectCounts.get(subject)||{format:0,keys:0};item.format++;subjectCounts.set(subject,item)}
 for(const row of cpuPending){const subject=row.subject||'Sin materia';const item=subjectCounts.get(subject)||{format:0,keys:0};item.keys++;subjectCounts.set(subject,item)}
 const cpuAuditSummary=[...subjectCounts].sort((a,b)=>a[0].localeCompare(b[0],'es')).map(([subject,counts])=>`<tr><td>${esc(subject)}</td><td>${counts.format}</td><td>${counts.keys}</td></tr>`).join('');

 const label=i=>Number.isInteger(i)&&i>=0&&i<=4?'ABCDE'[i]+')':'Sin clave';
 const keyText=(row,i)=>Number.isInteger(i)&&i>=0&&i<(row.options||[]).length?label(i)+' '+String(row.options[i]).replace(/^\\s*(?:[A-Ea-e]\\s*[).:-]\\s*)+/,''):label(i);
 const alertCard=row=>`<div class="listitem" style="border-left:4px solid ${row.status==='pending'?'#ca7c13':'#258469'};padding-left:14px">
  <strong>${esc(row.subject)} · Semana ${esc(row.week??'Sin asignar')} · Pregunta ${esc(row.original_number)}</strong>
  <p>${esc(row.statement||'')}</p>
  <p><strong>Clave originalmente registrada:</strong> ${esc(keyText(row,row.original_correct_index))}</p>
  <p><strong>Clave actual en banco:</strong> ${esc(keyText(row,row.current_correct_index))}</p>
  <p><strong>Resultado del contraste:</strong> ${esc(row.proposed_answer||'No determinado')}</p>
  <p><strong>Motivo de la alerta:</strong> ${esc(row.reason)}</p>
  ${row.evidence_url?'<p><a href="'+esc(row.evidence_url)+'" target="_blank" rel="noopener noreferrer">Consultar fuente de contraste</a></p>':''}
  <p><strong>Estado:</strong> ${row.status==='reviewed'?'Revisada por administración':'Pendiente de verificar con docente o material original'}</p>
  ${row.resolution_note?'<p><strong>Nota de revisión:</strong> '+esc(row.resolution_note)+'</p>':''}
  <button class="secondary" data-quality-question="${esc(row.id)}">Abrir en revisión</button>
  <button class="secondary" data-audit-discrepancy="${row.discrepancy_id}" data-audit-status="${row.status==='pending'?'reviewed':'pending'}">${row.status==='pending'?'Registrar revisión':'Reabrir observación'}</button>
 </div>`;
 return `<div class="card"><h2>🔎 Auditoría académica</h2>
  <p class="muted">Control de formato, desarrollos y discrepancias entre la clave registrada y una fuente de contraste. Una alerta no cambia la respuesta oficial: permite comprobar si el docente corrigió la clave, si existe un error en el solucionario o si se marcó una opción equivocada.</p>
  <button id="runQualityAudit">${academicAuditLoaded?'Volver a analizar':'Analizar preguntas publicadas'}</button>
  <p id="qualityStatus" class="muted" role="status">${esc(academicAuditError)}</p>
  ${academicAuditLoaded?`
   <h3>Resumen de observaciones · CPU-UNSM</h3>
   <p class="muted small">Los conteos representan observaciones detectadas, no preguntas académicamente verificadas. Las claves deben contrastarse con la separata o el solucionario original. Beca 18 no se incluye en este resumen.</p>
   ${cpuAuditSummary?'<div style="overflow-x:auto"><table><thead><tr><th>Curso</th><th>Formato o explicación</th><th>Claves pendientes</th></tr></thead><tbody>'+cpuAuditSummary+'</tbody></table></div>':'<p>No hay observaciones registradas de CPU-UNSM en la auditoría cargada.</p>'}
   <div class="field"><label for="cpuAuditSubject">Filtrar observaciones por curso CPU-UNSM</label><select id="cpuAuditSubject"><option value="">Todos los cursos</option>${auditSubjects.map(s=>`<option value="${esc(s)}" ${cpuAuditSubjectFilter===s?'selected':''}>${esc(s)}</option>`).join('')}</select></div>
   <h3>Discrepancias de clave para seguimiento</h3>
   <div class="learning-stats"><div><strong>${filteredPending.length}</strong><span>Pendientes</span></div><div><strong>${filteredReviewed.length}</strong><span>Revisadas (con historial)</span></div></div>
   ${pending.length?filteredPending.map(alertCard).join(''):'<p>No hay discrepancias pendientes registradas.</p>'}
   ${reviewed.length?'<details><summary>Mostrar '+reviewed.length+' observación(es) revisada(s)</summary>'+filteredReviewed.map(alertCard).join('')+'</details>':''}
   <h3>Otras observaciones automáticas</h3>
   <div class="learning-stats"><div><strong>${filteredFindings.length}</strong><span>Preguntas con observaciones de formato o explicación</span></div></div>
   ${academicFindings.length?filteredFindings.slice(0,250).map(row=>`<div class="listitem"><strong>${esc(row.subject||'Materia')} · ${esc(row.modality||'')} · ${row.week==null?'Sin semana':'Semana '+esc(row.week)} · N.º ${row.original_number??'—'}</strong><p class="muted small">Observaciones:</p><ul>${(row.issues||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><button class="secondary" data-quality-question="${esc(row.id)}">Abrir en revisión</button></div>`).join(''):'<p>Sin observaciones según las reglas automáticas. Las claves requieren comprobación académica.</p>'}
   ${academicFindings.length>250?'<p class="muted">Se muestran las primeras 250 preguntas.</p>':''}
  `:''}
 </div>`;
}
async function loadAcademicQuality(){
 const status=$('qualityStatus'),btn=$('runQualityAudit');
 if(btn)btn.disabled=true;
 if(status)status.textContent='Revisando alertas y explicaciones...';
 const [standard,discrepancies]=await Promise.all([
  db.rpc('admin_academic_quality_audit'),
  db.rpc('admin_academic_key_discrepancies')
 ]);
 const errors=[standard.error?.message,discrepancies.error?.message].filter(Boolean);
 academicAuditError=errors.join(' | ');
 academicFindings=standard.error?[]:Array.isArray(standard.data?.findings)?standard.data.findings:[];
 academicKeyAlerts=discrepancies.error?[]:Array.isArray(discrepancies.data?.findings)?discrepancies.data.findings:[];
 academicAuditLoaded=!errors.length;
 render();
}
function bindAcademicQuality(){
 $('cpuAuditSubject')?.addEventListener('change',e=>{cpuAuditSubjectFilter=e.target.value;render()});
 $('runQualityAudit')?.addEventListener('click',loadAcademicQuality);
 document.querySelectorAll('[data-quality-question]').forEach(b=>b.addEventListener('click',()=>{
  const q=questions.find(x=>x.id===b.dataset.qualityQuestion);
  if(!q)return;
  selectedModality=q.modality||'CPU-UNSM';
  reviewFilter={subject:q.subject||'',week:q.exam_id?'exam-'+q.exam_id:q.week==null?'unassigned':'week-'+q.week,status:''};
  reviewSelected=null;relationReview=null;page='review';render();
  const button=[...document.querySelectorAll('[data-review-id]')].find(x=>x.dataset.reviewId===q.id);
  button?.click();
 }));
 document.querySelectorAll('[data-audit-discrepancy]').forEach(b=>b.addEventListener('click',async()=>{
  const id=Number(b.dataset.auditDiscrepancy),target=b.dataset.auditStatus;
  const entry=academicKeyAlerts.find(x=>x.discrepancy_id===id);
  if(!entry)return;
  const note=target==='reviewed'
   ?prompt('Indica qué comprobaste con el docente o documento y si corregiste la clave. Esta nota quedará en el historial:','')
   :prompt('Motivo para reabrir la observación (opcional):','');
  if(note===null)return;
  if(target==='reviewed'&&!note.trim()){alert('Para marcar como revisada debes registrar una conclusión.');return}
  b.disabled=true;
  const {error}=await db.rpc('admin_review_academic_key_discrepancy',{p_id:id,p_status:target,p_resolution_note:note});
  if(error){alert('No se pudo registrar la revisión: '+error.message);b.disabled=false;return}
  await loadAcademicQuality();
 }));
}

function recordLearningEvent(type,course=null,week=null,seconds=0){
 if(!user||profile?.role!=='student'||!access?.allowed||!db)return;
 db.rpc('record_student_learning_event',{p_event_type:type,p_course:course,p_week:week,p_active_seconds:seconds})
  .then(({error})=>{if(error)console.warn('Seguimiento de estudio:',error.message)})
  .catch(error=>console.warn('Seguimiento de estudio:',error));
}
window.cachimbolabRecordLearningEvent=recordLearningEvent;
function startLearningHeartbeat(){
 if(learningHeartbeatStarted)return;
 learningHeartbeatStarted=true;
 setInterval(()=>{
  if(document.visibilityState==='visible'&&document.hasFocus())recordLearningEvent('active',null,null,60);
 },60000);
}
function activityPage(){
 if(!admin())return notice('Acceso exclusivo para administradores',true);
 const n=activityRows.length,active=activityRows.filter(x=>Number(x.practice_count)+Number(x.attempt_count)>0).length;
 const date=v=>v?new Date(v).toLocaleString('es-PE',{timeZone:'America/Lima',dateStyle:'short',timeStyle:'short'}):'Sin registro';
 const summary=activityLearningReport.summary||[],recent=activityLearningReport.recent||[];
 const byStudent=new Map(summary.map(s=>[s.student_id,s]));
 const duration=s=>{const m=Math.round(Number(s||0)/60);return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'};
 const types={entry:'Ingreso',course:'Curso abierto',week:'Semana abierta'};
 const detailTable='<h3>Historial de accesos y lecciones</h3><p class="muted small">Últimos 150 eventos. El tiempo es aproximado: indica que la pestaña estaba visible y enfocada, no demuestra atención o aprendizaje.</p><div style="overflow-x:auto"><table style="width:100%;text-align:left"><thead><tr><th style="padding:10px;min-width:130px">Alumno</th><th style="padding:10px;min-width:130px">Fecha y hora</th><th style="padding:10px;min-width:110px">Actividad</th><th style="padding:10px;min-width:120px">Curso</th><th style="padding:10px;text-align:center;min-width:75px">Semana</th></tr></thead><tbody>'+recent.map(e=>'<tr><td>'+esc(e.student_name||'Alumno')+'</td><td>'+esc(date(e.created_at))+'</td><td>'+esc(types[e.event_type]||e.event_type)+'</td><td>'+esc(e.course||'—')+'</td><td style="text-align:center;padding:10px;vertical-align:middle">'+esc(e.week||'—')+'</td></tr>').join('')+'</tbody></table></div>'+(recent.length?'':'<p>Aún no hay ingresos nuevos registrados desde la activación del seguimiento.</p>');
 return `<div class="card"><h2>Seguimiento de estudiantes</h2><p class="muted">Consulta de actividad registrada. Un inicio de sesión no significa necesariamente que el alumno haya practicado. Los datos se actualizan al pulsar el botón.</p><button id="loadActivity">${activityLoaded?'Actualizar actividad':'Consultar actividad'}</button><p id="activityStatus" class="muted" role="status">${esc(activityError)}</p>${activityLoaded?`<div class="grid"><div class="card"><div class="muted">Estudiantes</div><div class="stat">${n}</div></div><div class="card"><div class="muted">Con actividad</div><div class="stat">${active}</div></div><div class="card"><div class="muted">Sin actividad registrada</div><div class="stat">${n-active}</div></div></div><div style="overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch"><table style="width:100%;min-width:1060px;border-collapse:collapse;text-align:left;table-layout:auto"><thead><tr><th style="min-width:160px;padding:10px;text-align:left">Estudiante</th><th style="min-width:135px;padding:10px;text-align:left">Último ingreso</th><th style="min-width:110px;padding:10px;text-align:center;vertical-align:middle">Ingresos registrados</th><th style="min-width:105px;padding:10px;text-align:center;vertical-align:middle">Semanas visitadas</th><th style="min-width:100px;padding:10px;text-align:center;vertical-align:middle">Tiempo aprox.</th><th style="min-width:115px;padding:10px;text-align:center;vertical-align:middle">Respuestas de práctica</th><th style="min-width:90px;padding:10px;text-align:center;vertical-align:middle">Simulacros</th><th style="min-width:130px;padding:10px;text-align:center;vertical-align:middle">Aciertos en simulacros</th><th style="min-width:135px;padding:10px;text-align:left">Último simulacro</th></tr></thead><tbody>${activityRows.map(x=>`<tr><td style="padding:10px;min-width:160px;vertical-align:middle;overflow-wrap:break-word">${esc(x.student_name||'Sin nombre')}<br><button type="button" class="secondary" onclick="openStudentPracticeDetail('${esc(x.student_id)}')">Ver seguimiento</button></td><td style="padding:10px;vertical-align:middle;white-space:nowrap">${esc(date(byStudent.get(x.student_id)?.last_entry||x.last_sign_in_at))}</td><td style="padding:10px;text-align:center;vertical-align:middle;font-variant-numeric:tabular-nums;white-space:nowrap">${Number(byStudent.get(x.student_id)?.entry_count)||0}</td><td style="padding:10px;text-align:center;vertical-align:middle;font-variant-numeric:tabular-nums;white-space:nowrap">${Number(byStudent.get(x.student_id)?.unique_weeks)||0}</td><td style="padding:10px;text-align:center;vertical-align:middle;font-variant-numeric:tabular-nums;white-space:nowrap">${duration(byStudent.get(x.student_id)?.active_seconds)}</td><td style="padding:10px;text-align:center;vertical-align:middle;font-variant-numeric:tabular-nums;white-space:nowrap">${Number(x.practice_count)||0}</td><td style="padding:10px;text-align:center;vertical-align:middle;font-variant-numeric:tabular-nums;white-space:nowrap">${Number(x.attempt_count)||0}</td><td style="padding:10px;text-align:center;vertical-align:middle;font-variant-numeric:tabular-nums;white-space:nowrap">${Number(x.quiz_correct)||0} / ${Number(x.quiz_questions)||0}</td><td style="padding:10px;vertical-align:middle;white-space:nowrap">${esc(date(x.last_attempt))}</td></tr>`).join('')}</tbody></table></div>${detailTable}${!n?'<p>No hay estudiantes registrados.</p>':''}`:''}</div>`;
}
async function loadActivity(){
 const button=$('loadActivity');if(button)button.disabled=true;
 const [{data,error},{data:learning,error:learningError}]=await Promise.all([db.rpc('admin_student_activity'),db.rpc('admin_learning_event_report')]);
 if(error){activityError='No se pudo consultar: '+error.message;const st=$('activityStatus');if(st)st.textContent=activityError;if(button)button.disabled=false;return;}
 activityRows=Array.isArray(data)?data:[];
 activityLearningReport=learningError?{summary:[],recent:[]}:(learning||{summary:[],recent:[]});
 activityLoaded=true;activityError=learningError?'El historial ampliado no está disponible: '+learningError.message:'';render();
}
function studentsPage(){
 if(!admin())return notice('Solo el administrador puede gestionar alumnos',true);
 return `<div class="card"><h2>Control de alumnos</h2><p class="muted">Los pagos se reciben fuera de la web. Solo tú autorizas, renuevas, suspendes y liberas navegadores.</p><button id="loadStudents">Actualizar lista</button><p id="studentsStatus" class="muted"></p><div id="studentsList">${students.map(x=>`<div class="listitem"><strong>${esc(x.student_name||'Estudiante sin nombre')}</strong><p class="small">Correo: ${esc(x.student_email||'No disponible')}</p><p class="small">ID: ${esc(x.student_id)} · ${esc(x.access_status)} · ${x.expires_at?esc(new Date(x.expires_at).toLocaleString('es-PE')):'Sin vencimiento'} · Dispositivos: ${Number(x.devices_registered)||0}/${Number(x.max_devices)||1}</p><p class="small muted">Pago: ${esc(x.payment_method||'sin registrar')} · S/ ${esc(x.payment_amount??'—')}</p><div class="field" style="margin-top:12px"><strong>Dispositivos permitidos</strong><div class="actions" style="margin:8px 0;gap:8px"><select data-device-limit="${esc(x.student_id)}" aria-label="Límite de dispositivos de ${esc(x.student_name||'estudiante')}"><option value="1" ${Number(x.max_devices)!==2?'selected':''}>1 dispositivo (predeterminado)</option><option value="2" ${Number(x.max_devices)===2?'selected':''}>2 dispositivos</option></select><button type="button" class="secondary" data-student-action="device_limit" data-student-id="${esc(x.student_id)}">Guardar límite</button></div><p class="muted small">Permite celular y laptop al alumno seleccionado. Cambiar de 2 a 1 desautoriza el segundo dispositivo.</p></div><div class="field" style="margin-top:12px"><strong>Servicios contratados</strong><div class="actions" style="margin:8px 0;gap:16px;flex-wrap:wrap"><label><input type="checkbox" data-service-cpu="${esc(x.student_id)}" ${(x.services||[]).includes('CPU-UNSM')?'checked':''}> CPU-UNSM</label><label><input type="checkbox" data-service-beca="${esc(x.student_id)}" ${(x.services||[]).includes('BECA18')?'checked':''}> Beca 18</label></div><p class="small muted">Marca uno, ambos o ninguno; después guarda. Debes autorizar también el período de acceso.</p></div><div class="actions"><button class="secondary" data-student-action="services" data-student-id="${esc(x.student_id)}">Guardar servicios</button><button data-student-action="approve" data-student-id="${esc(x.student_id)}">Autorizar / renovar</button><button class="secondary" data-student-action="payment" data-student-id="${esc(x.student_id)}">Registrar pago</button><button class="secondary" data-student-action="release_device" data-student-id="${esc(x.student_id)}">Liberar navegador</button><button class="secondary" data-student-action="suspend" data-student-id="${esc(x.student_id)}">Suspender</button></div></div>`).join('')||'<p>Presiona «Actualizar lista» para cargar los alumnos.</p>'}</div></div>`;
}
async function loadStudents(){
 const [base,permissions,limits]=await Promise.all([db.rpc('admin_list_students'),db.rpc('admin_get_student_services'),db.rpc('admin_get_student_device_limits')]);
 if(base.error){const status=$('studentsStatus');if(status)status.textContent=base.error.message;return}
 if(permissions.error){const status=$('studentsStatus');if(status)status.textContent='Error al consultar permisos: '+permissions.error.message;return}
 if(limits.error){const status=$('studentsStatus');if(status)status.textContent='Error al consultar dispositivos: '+limits.error.message;return}
 const byId=new Map((permissions.data||[]).map(x=>[x.student_id,x.services||[]]));
 const byDevice=new Map((limits.data||[]).map(x=>[x.student_id,x]));
 students=(base.data||[]).map(x=>({...x,services:byId.get(x.student_id)||[],max_devices:byDevice.get(x.student_id)?.max_devices||1,devices_registered:byDevice.get(x.student_id)?.devices_registered||0}));render();
}
function bindStudents(){
 $('loadStudents').onclick=loadStudents;
 document.querySelectorAll('[data-student-action]').forEach(b=>b.onclick=async()=>{
  const id=b.dataset.studentId,action=b.dataset.studentAction,student=students.find(x=>x.student_id===id);
  if(!student)return;
  let rpc,args;
  if(action==='device_limit'){
   const limit=Number(document.querySelector('[data-device-limit="'+id+'"]')?.value);
   if(![1,2].includes(limit))return;
   if(limit===Number(student.max_devices))return;
   if(!confirm('¿Permitir '+limit+' dispositivo(s) a '+(student.student_name||'este estudiante')+'?'+(limit===1?' Se desautorizará el segundo dispositivo.':'')))return;
   b.disabled=true;
   const {error}=await db.rpc('admin_set_student_device_limit',{p_student_id:id,p_max_devices:limit});
   if(error){alert('No se pudo actualizar el límite: '+error.message);b.disabled=false;return}
   await loadStudents();return;
  }
  if(action==='services'){
   const current=student.services||[];
   const cpu=document.querySelector('[data-service-cpu="'+id+'"]')?.checked===true;
   const beca=document.querySelector('[data-service-beca="'+id+'"]')?.checked===true;
   const services=[...(cpu?['CPU-UNSM']:[]),...(beca?['BECA18']:[])];
   if(!confirm('Alumno: '+(student.student_name||'Sin nombre')+'\\nServicios anteriores: '+(current.join(' + ')||'ninguno')+'\\nServicios nuevos: '+(services.join(' + ')||'ninguno')+'\\n¿Guardar estos permisos?'))return;
   b.disabled=true;
   const {error}=await db.rpc('admin_set_student_services',{p_student_id:id,p_services:services});
   if(error){alert('No se pudieron actualizar los servicios: '+error.message);b.disabled=false;return}
   await loadStudents();return;
  }
  if(action==='approve'){
   const suggested=student.expires_at&&new Date(student.expires_at)>new Date()?new Date(student.expires_at):new Date(Date.now()+30*86400000);
   const date=prompt('Fecha de vencimiento (AAAA-MM-DD):',suggested.toISOString().slice(0,10));
   if(date===null)return;
   if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date+'T23:59:59'))){alert('Fecha inválida');return}
   rpc='admin_authorize_student';args={p_student_id:id,p_expires_at:new Date(date+'T23:59:59').toISOString()};
  }else if(action==='payment'){
   const method=prompt('Medio de pago: Yape, Plin, Transferencia o Efectivo',student.payment_method||'Yape');
   if(method===null)return;
   const normalized=['Yape','Plin','Transferencia','Efectivo'].find(x=>x.toLowerCase()===method.trim().toLowerCase());
   if(!normalized){alert('Medio de pago inválido');return}
   const amount=prompt('Importe recibido en soles:',String(student.payment_amount??''));
   if(amount===null)return;
   if(!amount.trim()||!Number.isFinite(Number(amount))||Number(amount)<=0){alert('Importe inválido');return}
   const note=prompt('Observación (opcional):','');if(note===null)return;
   rpc='admin_register_payment';args={p_student_id:id,p_method:normalized,p_amount:Number(amount),p_notes:note};
  }else{
   if(!confirm(`¿Confirmas ${action==='suspend'?'suspender al alumno':'liberar su navegador'}?`))return;
   rpc=action==='suspend'?'admin_suspend_student':'admin_release_device';args={p_student_id:id};
  }
  b.disabled=true;
  const {error}=await db.rpc(rpc,args);
  if(error){alert('No se pudo actualizar: '+error.message);b.disabled=false;return}
  await loadStudents();
 });
}
function recoveryPasswordPage(){
 return `<div class="card" style="max-width:650px"><h2>Crear contraseña nueva</h2><p class="muted">Utiliza el enlace de recuperación enviado a tu correo.</p>${user?'<form id="setNewPasswordForm"><div class="field"><label for="newRecoveryPassword">Contraseña nueva (mínimo 6 caracteres)</label><input type="password" id="newRecoveryPassword" minlength="6" autocomplete="new-password" required></div><div class="field"><label for="confirmRecoveryPassword">Confirmar contraseña nueva</label><input type="password" id="confirmRecoveryPassword" minlength="6" autocomplete="new-password" required></div><button id="saveRecoveryPassword" type="submit">Guardar contraseña nueva</button></form>':'<p>No hay una sesión de recuperación válida. Solicita un enlace nuevo desde el inicio de sesión.</p>'}<p id="recoveryPasswordStatus" role="status" aria-live="polite"></p><button type="button" class="secondary" id="leaveRecovery">Volver al inicio</button></div>`;
}
function bindPasswordRecovery(){
 $('leaveRecovery').onclick=async()=>{
   passwordRecoveryMode=false;authMode='login';history.replaceState(null,'',location.pathname);
   if(user){await db.auth.signOut();user=null;}await refresh();
 };
 const form=$('setNewPasswordForm');if(!form)return;
 form.onsubmit=async e=>{
   e.preventDefault();const one=$('newRecoveryPassword').value,two=$('confirmRecoveryPassword').value;
   const status=$('recoveryPasswordStatus'),button=$('saveRecoveryPassword');
   if(one.length<6){status.textContent='La contraseña debe tener al menos 6 caracteres.';return;}
   if(one!==two){status.textContent='Las contraseñas no coinciden.';return;}
   button.disabled=true;status.textContent='Actualizando contraseña...';
   try{
     const {error}=await db.auth.updateUser({password:one});if(error)throw error;
     form.reset();status.textContent='Contraseña actualizada. Vuelve al inicio e ingresa con la nueva contraseña.';
     button.style.display='none';
   }catch(err){status.textContent='Error: '+(err?.message||'No se pudo actualizar.');button.disabled=false;}
 };
}
function mensajeErrorIngreso(error){
 const code=String(error?.code||'').toLowerCase();
 const message=String(error?.message||'').toLowerCase();
 if(code==='email_not_confirmed'||/email not confirmed/.test(message))
  return 'Tu correo aún no está confirmado. Abre el enlace de verificación recibido en tu correo (revisa Spam). Si no llegó, solicita ayuda al administrador; no crees otra cuenta.';
 if(code==='invalid_credentials'||/invalid login credentials/.test(message))
  return 'Correo o contraseña incorrectos. Revisa los datos o utiliza «Olvidé mi contraseña». Si es tu primer ingreso, verifica también el correo de confirmación.';
 if(code==='over_email_send_rate_limit'||code==='over_request_rate_limit'||/rate limit|too many requests|429/.test(message))
  return 'Se alcanzó temporalmente el límite de intentos o correos. Espera antes de reintentar y evita pulsar varias veces.';
 if(/failed to fetch|network|fetch failed/.test(message))
  return 'No se pudo conectar con el servicio de acceso. Comprueba tu conexión e inténtalo nuevamente.';
 return 'No se pudo iniciar sesión. Inténtalo nuevamente o contacta al administrador si continúa el problema.';
}
function login(){
 const signup=authMode==='signup';
 return `<div class="card"><h2>${signup?'Crear cuenta de estudiante':'Ingresar a CachimboLab'}</h2><p class="muted">${signup?'Completa tus datos para solicitar una cuenta. El administrador debe autorizar tu acceso antes de utilizar el banco académico.':'Ingresa con tu correo y contraseña. Si eres nuevo, selecciona «Crear cuenta».'}</p><form id="authForm">${signup?'<div class="field"><label for="authName">Nombre completo y apellidos</label><input id="authName" name="fullName" type="text" autocomplete="name" minlength="3" maxlength="120" required placeholder="Ej.: María Pérez López"></div>':''}<div class="field"><label for="authEmail">Correo electrónico</label><input id="authEmail" type="email" name="email" autocomplete="email" required></div><div class="field"><label for="authPassword">Contraseña (mínimo 6 caracteres)</label><input id="authPassword" type="password" name="password" autocomplete="${signup?'new-password':'current-password'}" minlength="6" required></div>${signup?'<div class="field"><label for="authConfirm">Confirmar contraseña</label><input id="authConfirm" type="password" name="confirmPassword" autocomplete="new-password" minlength="6" required></div>':''}<div class="actions"><button id="authSubmit" type="submit">${signup?'Registrar mi cuenta':'Ingresar'}</button><button type="button" id="authSwitch" class="secondary">${signup?'Ya tengo cuenta':'Crear cuenta'}</button></div></form>${!signup?'<button type="button" id="forgotPassword" class="secondary" style="margin-top:12px">¿Olvidaste tu contraseña?</button>':''}<p id="authStatus" class="muted" role="status" aria-live="polite"></p></div>`;
}

// Panel de preparación CPU: orienta antes de elegir materias y semanas.
function cpuStudyKey(){return 'cachimbolab_cpu_recent_'+(user?.id||'sin_sesion')}
function rememberCPUStudy(subject,week){
 if(!user||!subject||!Number.isInteger(Number(week))||week<1||week>16)return;
 try{localStorage.setItem(cpuStudyKey(),JSON.stringify({subject,week:Number(week)}));const key='cpu_week_visits_'+user.id;const visits=JSON.parse(localStorage.getItem(key)||'{}')||{};visits[subject+'|'+Number(week)]=true;localStorage.setItem(key,JSON.stringify(visits))}catch(_){}
}
window.cachimbolabRememberCPU=rememberCPUStudy;
function recentCPUStudy(){
 try{
  const row=JSON.parse(localStorage.getItem(cpuStudyKey())||'null');
  const subjects=['Psicología','Razonamiento Verbal','Cultura General','Educación Cívica','Historia','Geografía','Lenguaje y Literatura','Filosofía','Economía'];
  return row&&subjects.includes(row.subject)&&Number.isInteger(row.week)&&row.week>=1&&row.week<=16?row:null;
 }catch(_){return null}
}
function cpuWeekProgressMarkup(){
 const subjects=['Psicología','Razonamiento Verbal','Cultura General','Educación Cívica','Historia','Geografía','Lenguaje y Literatura','Filosofía','Economía'];
 let visits={};try{visits=JSON.parse(localStorage.getItem('cpu_week_visits_'+user.id)||'{}')||{}}catch(_){}
 const published=questions.filter(q=>q.modality==='CPU-UNSM'&&q.status==='published'&&!q.exam_id&&Number(q.week)>=1&&Number(q.week)<=16);
 return '<div class="card"><h3>📊 Progreso por curso y semana</h3><p class="muted small">Las semanas vistas son las lecciones que abriste en este navegador desde esta actualización; no equivalen a temas dominados. Los aciertos se registran por separado.</p><div style="overflow-x:auto"><table style="width:100%"><thead><tr><th>Curso</th><th>Semanas vistas</th><th>Preguntas publicadas</th><th>Ir al curso</th></tr></thead><tbody>'+
 subjects.map(subject=>{const seen=Array.from({length:16},(_,i)=>i+1).filter(w=>visits[subject+'|'+w]);const count=published.filter(q=>q.subject===subject).length;
 return '<tr><td>'+esc(subject)+'</td><td>'+seen.length+'/16 <span class="muted small">'+esc(seen.map(w=>'S'+w).join(', '))+'</span></td><td>'+count+'</td><td><button type="button" class="secondary" data-cpu-week-course="'+esc(subject)+'">Ver semanas</button></td></tr>'}).join('')+'</tbody></table></div></div>';
}
function cpuDashboardPage(){
 if(!hasService('CPU-UNSM'))return notice('No tienes acceso activo a CPU-UNSM.',true);
 const cpuProgress=Array.isArray(learningProgress?.by_subject)?learningProgress.by_subject.filter(x=>x.modality==='CPU-UNSM'):[];
 const total=cpuProgress.reduce((sum,x)=>sum+(Number(x.total)||0),0);
 const correct=cpuProgress.reduce((sum,x)=>sum+(Number(x.correct)||0),0);
 const errors=Array.isArray(learningProgress?.review)?learningProgress.review.filter(x=>x.modality==='CPU-UNSM').length:0;
 const recent=recentCPUStudy();
 const weak=cpuProgress.filter(x=>Number(x.total)>=3).sort((a,b)=>percent(a.correct,a.total)-percent(b.correct,b.total))[0];
 const lesson=recent?'<strong>'+esc(recent.subject)+'</strong> · Semana '+recent.week:'Elige un curso para empezar tu primera lección';
 const retry=weak?'Te recomendamos reforzar <strong>'+esc(weak.subject)+'</strong> ('+percent(weak.correct,weak.total)+'% de aciertos en tus últimas respuestas registradas).':'Comienza con una lección y después comprueba lo aprendido en una práctica.';
 return `<div class="card" style="background:linear-gradient(115deg,#e9f6fa,#ffffff);border:1px solid #c8e2ec">
  <p class="muted small" style="font-weight:700;letter-spacing:.04em">🎓 MI PREPARACIÓN CPU-UNSM</p>
  <h2 style="margin:8px 0">¿Qué vamos a estudiar hoy?</h2>
  <p>Continúa tu preparación con teoría, tarjetas, preguntas de comprensión y separatas oficiales. También puedes elegir libremente cualquier curso o semana.</p>
  <div class="learning-stats">
   <div><strong>${total}</strong><span>Preguntas trabajadas</span></div>
   <div><strong>${total?percent(correct,total)+'%':'—'}</strong><span>Aciertos actuales</span></div>
   <div><strong>${errors}</strong><span>Preguntas por reforzar</span></div>
  </div>
  ${learningProgressError?'<p class="muted small">El seguimiento está temporalmente indisponible. Puedes estudiar igualmente.</p>':''}
 </div>
 ${recent?`<div class="card" style="border-left:5px solid #0b847b">
  <h3>📖 Continúa donde te quedaste</h3>
  <p>${lesson}</p>
  <p class="muted small">Retoma el último curso y semana que abriste en este dispositivo.</p>
  <button type="button" data-cpu-action="continue">Continuar mi lección</button>
 </div>`:''}
 <div class="card"><h3>Elige cómo deseas prepararte</h3>
  <div class="grid">
   <div class="card"><h3>📚 Aprender</h3><p class="muted">Teoría, Atenea, tarjetas y lecciones por semana.</p><button type="button" class="cpu-primary-action" data-cpu-action="library">Abrir biblioteca interactiva</button></div>
   <div class="card"><h3>✏️ Practicar</h3><p class="muted">Escoge curso y semana para resolver preguntas publicadas.</p><button type="button" class="cpu-primary-action" data-cpu-action="practice">Elegir práctica</button></div>
   <div class="card"><h3>📝 Simulacros</h3><p class="muted">Evalúa tu preparación con preguntas y resultados.</p><button type="button" class="cpu-primary-action" data-cpu-action="quiz">Ver simulacros</button></div>
   <div class="card"><h3>🎯 Mis errores</h3><p class="muted">Vuelve a resolver las preguntas que necesitas reforzar.</p><button type="button" class="cpu-primary-action" data-cpu-action="mistakes">Repasar mis errores</button></div>
  </div>
 </div>
 ${cpuWeekProgressMarkup()}
 <div class="card"><h3>💡 Tu siguiente paso recomendado</h3><p>${retry}</p>
  <div class="actions">
   <button type="button" class="secondary" data-cpu-action="progress">Ver mi progreso</button>
   ${weak?'<button type="button" data-cpu-action="weak">Practicar curso recomendado</button>':''}
   <button type="button" class="secondary" data-cpu-action="weekly">Reto semanal</button>
  </div>
 </div>`;
}
function openCPUPracticeForLesson(subject,week){
 if(!hasService('CPU-UNSM'))return;
 selectedModality='CPU-UNSM';
 cpuPreferredPracticeSubject=subject||'';
 cpuPreferredPracticeWeek=Number.isInteger(Number(week))&&Number(week)>=1&&Number(week)<=16?Number(week):null;
 quiz=null;practice=null;page='practice';render();
}
window.cachimbolabPracticeLesson=openCPUPracticeForLesson;
function openCPULessonFromPractice(){
 if(!hasService('CPU-UNSM'))return;
 const selected=$('practiceSubject')?.value||cpuPreferredPracticeSubject;
 const weekValue=$('practiceWeek')?.value||cpuPreferredPracticeWeek;
 const week=weekValue?Number(weekValue):NaN;
 if(!selected||!Number.isInteger(week)||week<1||week>16){alert('Selecciona una materia y una semana para abrir su lección.');return}
 const availableLessons=['Psicología','Razonamiento Verbal','Cultura General','Educación Cívica','Historia','Geografía','Lenguaje y Literatura','Filosofía','Economía'];
 if(!availableLessons.includes(selected)||(selected==='Cultura General'&&![9,11,12,13].includes(week))){
  alert('Esta lección todavía no está disponible en la biblioteca. Puedes continuar con la práctica publicada.');
  return;
 }
 rememberCPUStudy(selected,week);
 selectedModality='CPU-UNSM';page='biblioteca';
 if(selected==='Psicología'){
  bibliotecaLeccionesVista=true;psicologiaSemanaSeleccionada=week;
 }else{
  bibliotecaLeccionesVista=false;bibVistaArea='Letras y humanidades';
  bibCursoPreparacion=selected;bibSemanaPreparacion=week;
 }
 render();
}
function openCPUCourseWeeks(subject){
 selectedModality='CPU-UNSM';page='biblioteca';bibliotecaLeccionesVista=false;bibVistaArea='Letras y humanidades';bibCursoPreparacion=subject;bibSemanaPreparacion=null;render();if(typeof bibLoad==='function')bibLoad();
}
function bindCPUDashboard(){
 document.querySelectorAll('[data-cpu-week-course]').forEach(b=>b.addEventListener('click',()=>openCPUCourseWeeks(b.dataset.cpuWeekCourse)));

 document.querySelectorAll('[data-cpu-action]').forEach(b=>b.addEventListener('click',()=>{
  const action=b.dataset.cpuAction;
  selectedModality='CPU-UNSM';
  if(action==='continue'){
   const recent=recentCPUStudy();
   page='biblioteca';
   if(recent){
    if(recent.subject==='Psicología'){
     bibliotecaLeccionesVista=true;psicologiaSemanaSeleccionada=recent.week;
    }else{
     bibliotecaLeccionesVista=false;bibVistaArea='Letras y humanidades';
     bibCursoPreparacion=recent.subject;bibSemanaPreparacion=recent.week;
    }
   }else{
    bibliotecaLeccionesVista=false;bibCursoPreparacion='';bibSemanaPreparacion=null;bibVistaArea='';
   }
  }else if(action==='library'){
   page='biblioteca';bibliotecaLeccionesVista=false;bibCursoPreparacion='';bibSemanaPreparacion=null;bibVistaArea='';
  }else if(action==='practice'||action==='weak'){
   if(action==='weak'){
    const weak=(learningProgress?.by_subject||[]).filter(x=>x.modality==='CPU-UNSM'&&Number(x.total)>=3).sort((a,b)=>percent(a.correct,a.total)-percent(b.correct,b.total))[0];
    cpuPreferredPracticeSubject=weak?.subject||'';
   }else{
    const recent=recentCPUStudy();
    cpuPreferredPracticeSubject=recent?.subject||'';
    cpuPreferredPracticeWeek=recent?.week||null;
   }
   practice=null;page='practice';
  }else if(['quiz','mistakes','progress','weekly'].includes(action))page=action;
  else return;
  render();
  if(page==='biblioteca'&&typeof bibLoad==='function')bibLoad();
 }));
}
let cpuPreferredPracticeSubject='';
let cpuPreferredPracticeWeek=null;

function home(){
  const cpu = questions.filter(q => q.modality === 'CPU-UNSM');
  const beca = questions.filter(q => q.modality === 'BECA18');
  const preguntasEstudio = questions.filter(q => teacher() || q.status === 'published');

  return `
    <div class="card">
      <h2>🎯 Elige tu modalidad de preparación</h2>
      <p>Selecciona el programa para el que deseas prepararte.</p>

      <div class="grid">
        <div class="card">
          <h2>🎓 CPU-UNSM</h2>
          <p>Estudio interactivo, prácticas y simulacros.</p>
          <p class="muted">${cpu.length} preguntas registradas</p>
          ${hasService('CPU-UNSM')?'<button type="button" id="selectCPU">Prepararme para CPU-UNSM</button>':'<p class="muted">🔒 Servicio no contratado. Solicita acceso al administrador.</p>'}
        </div>

        <div class="card">
          <h2>🏆 Beca 18</h2>
          <p>Preparación académica con preguntas independientes.</p>
          <p class="muted">${beca.length} preguntas registradas</p>
          ${hasService('BECA18')?'<button type="button" id="selectBeca">Prepararme para Beca 18</button><p><a href="beca18-clases.html" class="button" style="display:inline-block;text-decoration:none;background:#0d759b">📚 Estudiar Números y Letras</a></p>':'<p class="muted">🔒 Servicio no contratado. Solicita acceso al administrador.</p>'}
        </div>
      </div>
    </div>

    <div class="card" style="border:1px solid #93c5fd;background:linear-gradient(115deg,#eff6ff,#fff)">
      <h2>🧠 Laboratorio 3D de anatomía</h2>
      <p>Explora el cerebro y el cráneo en tres dimensiones. Selecciona estructuras, descubre sus funciones y practica su identificación.</p>
      <p><a href="laboratorio3d.html" class="button" style="display:inline-block;text-decoration:none;background:#2563eb;color:#fff;padding:12px 16px;border-radius:9px">Abrir laboratorio anatómico 3D ↗</a></p>
      <p><a href="biologia-semana12-3d.html" class="button" style="display:inline-block;text-decoration:none;background:#1464ad;color:#fff;padding:12px 16px;border-radius:9px">🧬 Sistemas urinario y reproductor 3D ↗</a></p><p><a href="sistemas-anatomia3d.html" class="button" style="display:inline-block;text-decoration:none;background:#087c76;color:#fff;padding:12px 16px;border-radius:9px">Explorar sistemas digestivo, respiratorio y cardiovascular 3D ↗</a></p><p class="muted small">Nuevos modelos didácticos y preguntas de identificación basadas en la semana 11.</p>
    </div>
    ${!teacher()?progressSnapshot():''}
    <div class="grid">
      <div class="card">
        <div class="muted">${teacher()?'Preguntas registradas':'Preguntas para practicar'}</div>
        <div class="stat">${preguntasEstudio.length}</div>
      </div>

      <div class="card">
        <div class="muted">Materias disponibles</div>
        <div class="stat">${new Set(preguntasEstudio.map(q=>q.subject)).size}</div>
      </div>

      <div class="card">
        <div class="muted">Simulacros completados</div>
        <div class="stat">${attempts.length}</div>
      </div>
    </div>


  `;
}


// Ejercicios de relación: las claves solo se consultan después de calificar mediante RPC.
function relationRows(q,withAnswers=false){
 const left=Array.isArray(q.columna_izquierda)?q.columna_izquierda:[];
 const right=Array.isArray(q.columna_derecha)?q.columna_derecha:[];
 return `<div class="relation-head"><strong>COLUMNA A</strong><strong>COLUMNA B</strong></div><div class="relation-rows">${right.map((r,i)=>`<div class="relation-row"><span>${i+1}. ${esc(left[i]||'')}</span><label class="relation-answer">(<input data-rel-answer="${i}" type="number" min="1" max="${left.length}" step="1" inputmode="numeric" aria-label="Número correspondiente a ${esc(r)}" value="${esc(relationAnswers[i]??'')}" ${withAnswers?'':'disabled'} ${relationGrade?'disabled':''}>) <span>${esc(r)}</span></label>${relationGrade?`<span class="relation-result ${relationGrade.detalle?.[i]?.correcto?'ok':'bad'}">${relationGrade.detalle?.[i]?.correcto?'✓':`✕ ${Number(relationGrade.detalle?.[i]?.respuesta_correcta)||'—'}`}</span>`:''}</div>`).join('')}</div>`;
}
function relationBankPanel(){
 if(selectedModality!=='CPU-UNSM'||!hasService('CPU-UNSM'))return '';
 if(!relationLoaded&&!relationBusy)queueMicrotask(loadRelations);
 const filtered=relationItems.filter(q=>q.estado==='publicado'&&(!$('subjectFilter')?.value||$('subjectFilter').value==='Razonamiento Verbal')&&(!$('weekFilter')?.value||String(q.semana)===$('weekFilter').value)).sort((a,b)=>Number(a.semana)-Number(b.semana)||(Number((a.titulo||'').match(/^\d+/)?.[0])||99)-(Number((b.titulo||'').match(/^\d+/)?.[0])||99)||a.titulo.localeCompare(b.titulo,'es'));
 const q=filtered.find(q=>q.id===relationSelected);
 return `<div class="card" style="margin-top:14px"><h2>Ejercicios de relacionar · Razonamiento Verbal</h2>${relationError?`<p style="color:#b91c1c">${esc(relationError)}</p>`:''}${filtered.map(q=>`<button type="button" class="secondary" data-rel-id="${esc(q.id)}">Semana ${Number(q.semana)||6} · ${Number(q.numero_original)>0?'Pregunta '+Number(q.numero_original)+' · ':''}${esc(q.titulo)}</button>`).join('')||'<p class="muted">No hay ejercicios de relación publicados con estos filtros.</p>'}${q?`<div class="card"><h3>${Number(q.numero_original)>0?'Pregunta '+Number(q.numero_original)+' · ':''}${esc(q.titulo)}</h3><p>${esc(q.enunciado)}</p>${relationRows(q,true)}${relationGrade?`<p class="relation-score">Resultado: ${Number(relationGrade.aciertos)||0} de ${Number(q.total_relaciones)} relaciones correctas.</p><button id="relationAgain" class="secondary">Volver a intentar</button>`:'<button id="relationCheck">Calificar relaciones</button>'}<p id="relationStatus" role="status"></p></div>`:''}</div>`;
}
async function loadRelations(){
 if(relationBusy)return;relationBusy=true;relationError='';
 const {data,error}=await db.rpc('cachimbolab_listar_relaciones',{p_device_token:deviceId});
 relationBusy=false;relationLoaded=true;
 if(error){relationError='No se pudieron cargar los ejercicios: '+error.message;relationItems=[];}
 else relationItems=Array.isArray(data)?data:[];
 if(page==='review'||page==='bank')render();
}
function bindRelations(){
 
 document.querySelectorAll('[data-rel-id]').forEach(b=>b.onclick=()=>{
  relationSelected=b.dataset.relId;relationAnswers=[];relationGrade=null;render();
 });
 document.querySelectorAll('[data-rel-answer]').forEach(el=>el.oninput=()=>{relationAnswers[Number(el.dataset.relAnswer)]=el.value});
 $('relationAgain')?.addEventListener('click',()=>{relationAnswers=[];relationGrade=null;render()});
 $('relationCheck')?.addEventListener('click',async()=>{
  const q=relationItems.find(x=>x.id===relationSelected);if(!q)return;
  const arr=Array.from({length:q.total_relaciones},(_,i)=>{const v=relationAnswers[i];return v===''||v==null?null:Number(v)});
  if(arr.some(v=>v!==null&&(!Number.isInteger(v)||v<1||v>q.total_relaciones))){$('relationStatus').textContent='Ingresa números enteros válidos dentro del rango.';return}
  const button=$('relationCheck');button.disabled=true;
  const {data,error}=await db.rpc('cachimbolab_calificar_relaciones',{p_id:q.id,p_respuestas:arr,p_device_token:deviceId});
  if(error){button.disabled=false;$('relationStatus').textContent='No se pudo calificar: '+error.message;return}
  relationGrade=data;render();
 });
}

// Vista previa exclusiva para administradores: no habilita el examen al estudiante.
// Convierte fracciones sencillas del texto a LaTeX SOLO en la vista previa.
function textoMatematicoVista(texto){
  const raw=String(texto??'');
  const safe=esc(raw);
  return safe.replace(/\b(\d+)\s*\/\s*(\d+)\b/g,(_match,a,b)=>`\\(${`\\frac{${a}}{${b}}`}\\)`);
}
function preguntasPublicadasVista(examId){
  return questions.filter(q=>q.exam_id===examId&&q.status==='published').sort(ordenarPreguntasPorNumero);
}
// Compacta saltos de línea redundantes alrededor de fórmulas en la vista previa.
// No modifica el contenido guardado en Supabase.
function explicacionCompactaVista(texto){
  return String(texto??'').trim()
    .replace(/\r\n?/g,'\n')
    // Normalizar delimitadores de fórmulas en bloque, incluso si están en líneas separadas.
    .replace(/\\\[\s*([\s\S]*?)\s*\\\]/g,(_m,formula)=>`$$${formula.trim()}$$`)
    .replace(/\n[ \t]*\n[ \t]*\n+/g,'\n\n');
}
// Interpreta **negritas** solo fuera de las fórmulas matemáticas.
// Los contenidos se escapan antes de producir HTML: no se ejecuta código del usuario.
function explicacionHtmlVista(texto){
  const normal=explicacionCompactaVista(texto);
  const partes=normal.split(/(\$\$[\s\S]*?\$\$|\\\([\s\S]*?\\\)|\$[^\n$]+\$)/g);
  return partes.map(parte=>{
    if(/^\$\$|^\\\(|^\$/.test(parte))return esc(parte);
    return esc(parte).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>');
  }).join('');
}
const estiloCompactoVista=`<style>
#examPreviewPanel .exam-preview-explanation{white-space:pre-line;line-height:1.35;margin:8px 0;overflow-wrap:anywhere}
#examPreviewPanel .exam-preview-explanation .katex-display{margin:.15em 0;overflow-x:auto;overflow-y:hidden;text-align:left}
#examPreviewPanel .exam-preview-explanation .katex-display>.katex{text-align:left}
#examPreviewPanel details>.card{padding:14px 18px}
#examPreviewPanel details h3{margin:8px 0}
</style>`;
function vistaPreviaExamen(){
  if(!admin()||!examPreview)return '';
  const e=examById(examPreview.examId);
  if(!e)return '';
  const publicadas=preguntasPublicadasVista(examPreview.examId);
  const posicion=publicadas.findIndex(x=>x.id===examPreview.questionId);
  const q=examPreview.data;
  const navegacion=`<div class="field"><label for="examPreviewSelect">Seleccionar pregunta publicada (${publicadas.length})</label><select id="examPreviewSelect">${publicadas.map((x,i)=>`<option value="${esc(x.id)}" ${x.id===examPreview.questionId?'selected':''}>Pregunta N.º ${esc(x.original_number??i+1)} · ${esc(x.subject)}</option>`).join('')}</select></div><div class="actions"><button type="button" class="secondary" id="examPreviewPrev" ${posicion<=0?'disabled':''}>← Anterior</button><button type="button" class="secondary" id="examPreviewNext" ${posicion<0||posicion>=publicadas.length-1?'disabled':''}>Siguiente →</button></div>`;
  const encabezado=`<h2>Vista previa de administrador · ${esc(e.title)}</h2><p class="muted">Solo para administradores. Puedes revisar las ${publicadas.length} preguntas publicadas sin habilitar el examen para estudiantes.</p>${navegacion}`;
  const cerrar=`<div class="actions" style="margin-top:15px"><button type="button" class="secondary" id="examPreviewClose">Cerrar vista previa</button></div>`;
  if(examPreview.error)return `<div class="card" id="examPreviewPanel">${encabezado}<p role="alert">${esc(examPreview.error)}</p>${cerrar}</div>`;
  if(!q||q.id!==examPreview.questionId)return `<div class="card" id="examPreviewPanel">${encabezado}<p role="status">Cargando pregunta publicada...</p>${cerrar}</div>`;
  const opts=Array.isArray(q.options)?q.options:[];
  const idx=q.correct_index==null?null:Number(q.correct_index);
  const valid=idx!==null&&Number.isInteger(idx)&&idx>=0&&idx<opts.length;
  return `<div class="card" id="examPreviewPanel">${estiloCompactoVista}${encabezado}<h3>Pregunta N.º ${esc(q.original_number??'—')} · ${esc(q.subject)}</h3><p style="white-space:pre-wrap;line-height:1.8">${textoMatematicoVista(q.statement)}</p>${espacioImagenPrivada(q.statement_image_path,'Figura original')}${opts.map((o,i)=>`<div class="option">${'ABCDE'[i]}) ${textoMatematicoVista(o)}</div>`).join('')}<details style="margin-top:18px"><summary style="cursor:pointer;font-weight:700">Ver respuesta y desarrollo (solo administrador)</summary><div class="card"><p><strong>${valid?'Respuesta correcta: '+ 'ABCDE'[idx]+') '+textoMatematicoVista(opts[idx]):'Clave pendiente'}</strong></p><h3>Desarrollo paso a paso</h3><div class="exam-preview-explanation">${explicacionHtmlVista(q.explanation||'Sin explicación registrada.')}</div>${espacioImagenPrivada(q.solution_image_path,'Imagen de la solución')}</div></details>${cerrar}</div>`;
}
async function cargarPreguntaVistaPrevia(examId,questionId){
  if(!admin())return;
  const publicada=preguntasPublicadasVista(examId).find(q=>q.id===questionId);
  if(!publicada)return;
  const solicitud=++examPreviewRequest;
  examPreview={examId,questionId,data:null,error:''};
  if(page==='exams')render();
  try{
    const {data,error}=await db.rpc('get_question_for_review',{p_question_id:questionId});
    if(error)throw error;
    if(!data)throw Error('No se recibió información de la pregunta.');
    if(solicitud!==examPreviewRequest||!examPreview||examPreview.examId!==examId)return;
    examPreview={examId,questionId,data:{...publicada,...data,id:questionId},error:''};
  }catch(err){
    if(solicitud!==examPreviewRequest||!examPreview)return;
    examPreview={examId,questionId,data:null,error:'No se pudo cargar la vista previa: '+(err?.message||'Error desconocido')};
  }
  if(page==='exams'){
    render();
    $('examPreviewPanel')?.scrollIntoView({behavior:'smooth',block:'start'});
  }
}
// Módulo de exámenes: independiente de las separatas, sin mostrar claves antes de calificar.
function examsPage(){
 if(!hasService('CPU-UNSM'))return notice('Solo alumnos con CPU-UNSM pueden abrir estos exámenes.',true);
 if(examsError&&!teacher())return notice('No se pudo consultar el catálogo de exámenes. Contacta al administrador.',true);
 const available=exams.filter(e=>hasService('CPU-UNSM')&&(teacher()||e.status==='published'));
 // Categorías fijas: visibles aunque aún no existan exámenes cargados.
 // Se admiten códigos históricos para ordinarios y quinto de secundaria.
 const examCategory=t=>{
  const v=String(t||'').trim().toUpperCase().replace(/[ÁÀ]/g,'A').replace(/[ÉÈ]/g,'E').replace(/[ÍÌ]/g,'I').replace(/[ÓÒ]/g,'O').replace(/[ÚÙ]/g,'U').replace(/[\s-]+/g,'_');
  if(['CPU','CPU_UNSM','PREUNIVERSITARIO'].includes(v))return 'CPU';
  if(['EXTRAORDINARIO','EXTRAORDINARIA','EXTRAORDINARIOS','ADMISION_EXTRAORDINARIA'].includes(v))return 'EXTRAORDINARIO';
  if(['ADMISION','ORDINARIO','ORDINARIA','ORDINARIOS','ADMISION_ORDINARIA'].includes(v))return 'ORDINARIO';
  if(['QUINTO_SECUNDARIA','QUINTO','5TO','5TO_SECUNDARIA','5_SECUNDARIA','QUINTO_ANO','QUINTO_ANIO'].includes(v))return 'QUINTO_SECUNDARIA';
  return v;
 };
 const fixedTypes=['QUINTO_SECUNDARIA','EXTRAORDINARIO','ORDINARIO','CPU'];
 const types=[...fixedTypes,...new Set(available.map(e=>examCategory(e.exam_type)).filter(t=>t&&!fixedTypes.includes(t)))];
 const filteredType=available.filter(e=>!examTypeFilter||examCategory(e.exam_type)===examTypeFilter);
 const cycles=[...new Set(filteredType.map(e=>e.cycle||String(e.exam_year)))].sort().reverse();
 const visible=filteredType.filter(e=>!examCycleFilter||(e.cycle||String(e.exam_year))===examCycleFilter);
 const labels={CPU:'Exámenes CPU-UNSM',EXTRAORDINARIO:'Exámenes extraordinarios',ORDINARIO:'Exámenes ordinarios',QUINTO_SECUNDARIA:'Exámenes de 5.º de secundaria'};
 const filters=`<div class="filters"><select id="examType"><option value="">Todos los tipos</option>${types.map(t=>`<option value="${esc(t)}" ${examTypeFilter===t?'selected':''}>${esc(labels[t]||t)}</option>`).join('')}</select><select id="examCycle"><option value="">Todos los ciclos y años</option>${cycles.map(c=>`<option value="${esc(c)}" ${examCycleFilter===c?'selected':''}>${esc(c)}</option>`).join('')}</select></div>`;
 if(examSession){
  const e=examById(examSession.examId),q=examSession.items[examSession.i];
  if(!e||!q){examSession=null;return notice('El examen ya no está disponible.');}
  if(examSession.result){
   const details=Array.isArray(examSession.result.details)?examSession.result.details:[];
   const correct=Number(examSession.result.correct)||0,total=Number(examSession.result.total)||examSession.items.length;
   return `<div class="card"><h2>${esc(e.title)} · Resultado</h2><div class="stat">${correct}/${total}</div><p>Tiempo empleado: ${timeFmt(Date.now()-examSession.startedAt)}</p><button id="examFinish">Volver a exámenes</button></div><div class="card"><h3>Revisión de respuestas</h3>${examSession.items.map((item,i)=>{const d=details.find(x=>String(x.id)===String(item.id));const k=Number(d?.correct_index),valid=Boolean(d)&&Number.isInteger(k)&&k>=0&&k<item.options.length;return `<div class="listitem"><strong>N.º ${esc(item.original_number??i+1)} · ${esc(item.subject)}</strong><p>${esc(item.statement)}</p>${espacioImagenPrivada(item.statement_image_path,'Figura del examen')}${figuraGeometriaSemana11(item)}<p>Tu respuesta: ${examSession.answers[i]==null?'En blanco':esc('ABCDE'[examSession.answers[i]])} · Correcta: ${valid?'ABCDE'[k]:'Clave pendiente'}</p>${valid?`<p>${esc(d.explanation||'Desarrollo aún no disponible.')}</p>${espacioImagenPrivada(item.solution_image_path,'Solución')}`:''}</div>`}).join('')}</div>`;
  }
  return `<div class="card"><h2>${esc(e.title)}</h2><p class="muted">Pregunta ${examSession.i+1} de ${examSession.items.length} · N.º ${esc(q.original_number??'—')} · ${esc(q.subject)}</p><h3>${esc(q.statement)}</h3>${espacioImagenPrivada(q.statement_image_path,'Figura del examen')}${figuraGeometriaSemana11(q)}${(Array.isArray(q.options)?q.options:[]).map((o,i)=>`<label class="option"><input type="radio" name="examChoice" value="${i}" ${examSession.answers[examSession.i]===i?'checked':''}>${'ABCDE'[i]}) ${esc(o)}</label>`).join('')}<div class="actions"><button id="examPrev" class="secondary" ${examSession.i===0?'disabled':''}>Anterior</button><button id="examNext">${examSession.i===examSession.items.length-1?'Entregar examen':'Siguiente'}</button><button id="examCancel" class="secondary">Salir</button></div><p id="examStatus" class="muted" role="status"></p></div>`;
 }
 return `<div class="card"><h2>Exámenes de admisión</h2><p class="muted">Resuelve exámenes completos de CPU-UNSM, admisión ordinaria y 5.º de secundaria. Las separatas están en Banco académico.</p>${filters}${visible.map(e=>{const qs=questions.filter(q=>q.exam_id===e.id&&(teacher()||q.status==='published'));const published=qs.filter(q=>q.status==='published').length;const ready=!e._localFallback&&e.status==='published'&&qs.length>0&&qs.every(q=>q.status==='published');return `<div class="listitem"><strong>${esc(e.title)}</strong><p class="muted small">${esc(labels[examCategory(e.exam_type)]||e.exam_type)} · ${esc(e.cycle||e.exam_year)} · ${esc(e.exam_date||'Fecha por confirmar')} · ${qs.length} preguntas ${teacher()?'registradas':'publicadas'}</p>${teacher()?`<p class="muted small">${published} publicadas · ${qs.filter(q=>q.status==='draft').length} borradores · ${qs.filter(q=>q.status==='review').length} en revisión</p><span class="tag">${esc(e._localFallback?'Estado no verificable (RLS)':e.status)}</span> <button type="button" class="secondary" data-review-exam="${esc(e.id)}">Revisar sus preguntas</button> ${admin()&&published?`<button type="button" class="secondary" data-preview-exam="${esc(e.id)}">Vista previa (${published})</button>`:''} `:''}<button data-start-exam="${esc(e.id)}" ${ready?'':'disabled'}>${ready?'Resolver examen':'No disponible todavía'}</button></div>`}).join('')||'<p>Todavía no hay exámenes registrados o disponibles en esta categoría.</p>'}</div>${vistaPreviaExamen()}`;
}
function bindExams(){
  $('examPreviewClose')?.addEventListener('click',()=>{examPreviewRequest++;examPreview=null;render()});
  document.querySelectorAll('[data-preview-exam]').forEach(b=>b.onclick=()=>{
    if(!admin())return;
    const id=b.dataset.previewExam;
    const first=preguntasPublicadasVista(id)[0];
    if(first)cargarPreguntaVistaPrevia(id,first.id);
  });
  $('examPreviewSelect')?.addEventListener('change',e=>{
    if(examPreview)cargarPreguntaVistaPrevia(examPreview.examId,e.target.value);
  });
  for(const [buttonId,offset] of [['examPreviewPrev',-1],['examPreviewNext',1]]){
    $(buttonId)?.addEventListener('click',()=>{
      if(!examPreview)return;
      const items=preguntasPublicadasVista(examPreview.examId);
      const i=items.findIndex(x=>x.id===examPreview.questionId);
      if(i>=0&&items[i+offset])cargarPreguntaVistaPrevia(examPreview.examId,items[i+offset].id);
    });
  }
  $('examReload')?.addEventListener('click',refresh);
  document.querySelectorAll('[data-review-exam]').forEach(b=>b.onclick=()=>{selectedModality='CPU-UNSM';reviewFilter={subject:'',week:'exam-'+b.dataset.reviewExam,status:''};reviewSelected=null;relationReview=null;page='review';render();});
 $('examType')?.addEventListener('change',e=>{examTypeFilter=e.target.value;examCycleFilter='';render()});
 $('examCycle')?.addEventListener('change',e=>{examCycleFilter=e.target.value;render()});
 document.querySelectorAll('[data-start-exam]').forEach(b=>b.onclick=()=>{const e=examById(b.dataset.startExam);const qs=questions.filter(q=>q.exam_id===e?.id&&q.status==='published').sort(ordenarPreguntasPorNumero);if(!e||e.status!=='published'||!qs.length)return;examSession={examId:e.id,items:qs,i:0,answers:Array(qs.length).fill(null),startedAt:Date.now(),result:null};render()});
 $('examFinish')?.addEventListener('click',()=>{examSession=null;render()});
 $('examCancel')?.addEventListener('click',()=>{if(confirm('¿Salir del examen? Se perderán las respuestas no entregadas.')){examSession=null;render()}});
 $('examPrev')?.addEventListener('click',()=>{const choice=document.querySelector('input[name="examChoice"]:checked');examSession.answers[examSession.i]=choice?Number(choice.value):null;examSession.i--;render()});
 $('examNext')?.addEventListener('click',async()=>{const choice=document.querySelector('input[name="examChoice"]:checked');examSession.answers[examSession.i]=choice?Number(choice.value):null;if(examSession.i<examSession.items.length-1){examSession.i++;render();return}if(!confirm('¿Entregar el examen y recibir la calificación?'))return;const btn=$('examNext');btn.disabled=true;$('examStatus').textContent='Calificando...';const {data,error}=await db.rpc('grade_attempt',{p_answers:examSession.items.map((q,i)=>({id:q.id,selected:examSession.answers[i]}))});if(error){$('examStatus').textContent='No se pudo calificar: '+error.message;btn.disabled=false;return}examSession.result=data;render()});
}
function bank(){if(!admin())return notice('El banco de preguntas es exclusivo de la administración.',true);if(!hasService(selectedModality))return notice('No tienes contratado este servicio. Contacta al administrador.',true);return `<div class="card"><h2>Banco académico · ${selectedModality==='BECA18'?'Beca 18':'CPU-UNSM'}</h2><div class="filters"><select id="subjectFilter"><option value="">Todas las materias</option>${[...new Set(modalityQuestions().filter(q=>!q.exam_id).map(q=>q.subject))].sort().map(s=>`<option>${esc(s)}</option>`).join('')}</select><select id="weekFilter"><option value="">Todas las semanas</option>${[...new Set(modalityQuestions().filter(q=>!q.exam_id&&q.week!=null).map(q=>q.week))].sort((a,b)=>a-b).map(w=>`<option value="${w}">Semana ${w}</option>`).join('')}</select><input id="searchFilter" placeholder="Buscar enunciado o tema"></div><div id="bankList"></div></div>`}
function bankList(){
 const contenedor=$('bankList');
 liberarImagenesPrivadas(contenedor);
 const s=$('subjectFilter').value,w=$('weekFilter').value,t=$('searchFilter').value.toLowerCase();
 contenedor.innerHTML=questions.filter(q=>!q.exam_id&&q.modality===selectedModality&&(!s||q.subject===s)
&&(!w||String(q.week)===w)&&(`${q.statement} ${q.topic}`.toLowerCase().includes(t))).sort(ordenarPreguntasPorOrigenYNumero).map(q=>`<div class="listitem"><strong>${esc(q.subject)}${q.subject==='Razonamiento Verbal'&&q.topic?' · '+esc(q.topic):''} · ${esc(etiquetaOrigen(q))} · N.º ${q.original_number??'—'}</strong> ${admin()?`<span class="tag">${esc(q.status)}</span>`:''}<p>${esc(q.statement)}</p>${espacioImagenPrivada(q.statement_image_path,'Imagen del enunciado')}${figuraGeometriaSemana11(q)}${q.options.map((o,i)=>`<div class="small">${'ABCDE'[i]}) ${esc(o)}</div>`).join('')}<p class="muted small">${esc(q.topic)}</p>${admin()?`<button type="button" class="secondary" data-bank-solution="${esc(q.id)}">Ver solución</button><div class="bank-solution" id="bank-solution-${esc(q.id)}" hidden></div>`:''}</div>`).join('')||'<p>No hay preguntas con estos filtros.</p>';
 contenedor.insertAdjacentHTML('beforeend',relationBankPanel());
 bindRelations();
 mostrarFormulas();
 cargarImagenesPrivadas(contenedor);
 if(admin())bindBankSolutions();
}

function bindBankSolutions(){
  document.querySelectorAll('[data-bank-solution]').forEach(button=>{
    button.onclick=async()=>{
      if(!admin())return;
      const id=button.dataset.bankSolution;
      const target=document.getElementById('bank-solution-'+id);
      if(!target)return;
      if(!target.hidden){liberarImagenesPrivadas(target);target.innerHTML='';target.hidden=true;button.textContent='Ver solución';return;}
      button.disabled=true;button.textContent='Consultando...';
      const {data,error}=await db.rpc('get_question_for_review',{p_question_id:id});
      button.disabled=false;
      if(error||!data){
        target.innerHTML=`<p class="muted">${esc('No se pudo consultar la solución: '+(error?.message||'Sin datos'))}</p>`;
        target.hidden=false;button.textContent='Reintentar';return;
      }
      const index=Number(data.correct_index);
      const valid=Number.isInteger(index)&&index>=0&&index<5;
      const answer=valid?`${'ABCDE'[index]}) ${esc(data.options?.[index]||'')}`:'Clave no disponible';
      const imagenSolucion=data.solution_image_path || questions.find(q=>q.id===id)?.solution_image_path;
      const explicacion=(data.explanation||'').trim();
      const contenidoExplicacion=explicacion?(id==="0e0deab5-2916-4fba-854f-661ee222a0e1"?`<div class="bank-solution-explanation" style="line-height:1.35;margin:6px 0">${explicacion.split(/\n+/).filter(Boolean).map(line=>`<div style="margin:3px 0">${esc(line.replace(/^\$\$(.*)\$\$/,"\\($1\\)"))}</div>`).join("")}</div>`:`<div class="bank-solution-explanation" style="white-space:normal;line-height:1.4;margin:8px 0">${esc(explicacion)}</div>`):(imagenSolucion?'':'<p class="muted">Todavía no se ha registrado el desarrollo de esta pregunta.</p>');
      target.innerHTML=`<div class="card" style="padding:22px;border-radius:14px"><div style="font-weight:700;font-size:1.08rem;margin-bottom:12px">Respuesta correcta: ${answer}</div><h3 style="margin:0 0 14px">Desarrollo paso a paso</h3>${contenidoExplicacion}${espacioImagenPrivada(imagenSolucion,'Imagen de la solución')}</div>`;
      target.hidden=false;button.textContent='Ocultar solución';
      // La solución se descarga únicamente al abrirla.
      cargarImagenesPrivadas(target);
      if(typeof renderMathInElement==='function')renderMathInElement(target,{delimiters:[{left:'$$',right:'$$',display:true},{left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true},{left:'$',right:'$',display:false}],throwOnError:false});
    };
  });
}
// Beca 18: panel compartido; el texto se obtiene de un recurso estático, sin exponer claves.
let becaReadings={};
async function obtenerLecturasBeca(){
 if(!hasService('BECA18')||Object.keys(becaReadings).length)return;
 try{becaReadings=await window.becaPrivate.document('beca18_readings.json');}
 catch(error){console.error('No se pudieron obtener lecturas Beca 18:',error.message);}
}
async function cargarImagenesEspecialesBeca(raiz){
 if(!hasService('BECA18'))return;
 for(const img of raiz.querySelectorAll('img[data-beca-private-src]')){
  try{const src=await window.becaPrivate.image(img.dataset.becaPrivateSrc);if(img.isConnected)img.src=src;}
  catch(error){if(img.isConnected)img.alt='Imagen no disponible: '+error.message;}
 }
}
function becaReadingNumber(q){
 if(q?.modality!=='BECA18'||!String(q.cycle||'').includes('2023'))return 0;
 const n=Number(q.original_number);
 return n>=31&&n<=33?1:n>=34&&n<=37?2:n>=38&&n<=40?3:n>=41&&n<=44?4:n>=45&&n<=49?5:n>=50&&n<=53?6:n>=54&&n<=57?7:n>=58&&n<=60?8:0;
}
function becaReadingPanel(q){
 const n=becaReadingNumber(q);if(!n)return '';
 if(n===1)return `<section class="reading-panel"><h3>📖 Texto 1 · Lectura e infografía original</h3><div class="reading-scroll"><img data-beca-private-src="beca18_texto1.png" alt="Texto e infografía originales del examen Beca 18 de 2023" style="max-width:100%;height:auto"></div></section>`;
 return `<section class="reading-panel"><h3>📖 Texto ${n} · Lectura compartida</h3><div class="reading-scroll" style="white-space:pre-wrap">${esc(becaReadings[String(n)]||'Lectura en preparación. No publicar este bloque hasta verificar el texto original.')}</div></section>`;
}
function timeFmt(ms){const sec=Math.max(0,Math.floor(ms/1000));return `${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`}
function tickQuizTime(){if(!quiz||quiz.result)return;const now=Date.now();if(quiz.lastTick){quiz.elapsed[quiz.i]+=Math.max(0,now-quiz.lastTick)}quiz.lastTick=now;saveTimedExam();}
let quizTimerHandle=null;
const THIRD_EXAM_DURATION=150*60*1000;
let quizSubmitting=false;
function timedExamStorageKey(){return 'cachimbolab_timed_exam_2026_ii_'+(user?.id||'anonymous');}
function saveTimedExam(){
 if(!user||!quiz?.deadlineAt||quiz.result)return;
 try{
  localStorage.setItem(timedExamStorageKey(),JSON.stringify({
   questionIds:quiz.items.map(q=>q.id),answers:quiz.answers,
   elapsed:quiz.elapsed,i:quiz.i,deadlineAt:quiz.deadlineAt,
   lastTick:Date.now(),savedAt:Date.now(),challengeCycle:quiz.challengeCycle||null,challengeWeek:quiz.challengeWeek||null
  }));
 }catch(error){console.warn('No se pudo guardar el progreso del examen',error);}
}
function restoreTimedExam(){
 if(!user||quiz||!hasService('CPU-UNSM'))return;
 let saved;
 try{saved=JSON.parse(localStorage.getItem(timedExamStorageKey())||'null')}catch{return}
 if(!saved||!Array.isArray(saved.questionIds)||!Number.isFinite(saved.deadlineAt))return;
 const count=saved.questionIds.length,isWeekly=Number.isInteger(Number(saved.challengeWeek))&&Boolean(saved.challengeCycle);
 if(isWeekly?(count<1||count>20):(count!==100))return;
 const byId=new Map(questions.map(q=>[q.id,q]));
 const items=saved.questionIds.map(id=>byId.get(id));
 if(items.some(q=>!q||q.status!=='published'||q.modality!=='CPU-UNSM'||(isWeekly&&(q.week!==Number(saved.challengeWeek)||q.cycle!=='2026-II'||saved.challengeCycle!=='2026-II'||Number(saved.challengeWeek)<11||Number(saved.challengeWeek)>16))))return;
 quiz={items,answers:Array.from({length:count},(_,i)=>Number.isInteger(saved.answers?.[i])?saved.answers[i]:null),
 elapsed:Array.from({length:count},(_,i)=>Number(saved.elapsed?.[i])||0),
 i:Math.min(count-1,Math.max(0,Number(saved.i)||0)),
 deadlineAt:saved.deadlineAt,lastTick:Date.now(),result:null,
 ...(isWeekly?{challengeWeek:Number(saved.challengeWeek),challengeCycle:saved.challengeCycle}:{})};
 page='quiz';selectedModality='CPU-UNSM';
}
function clearTimedExam(){try{localStorage.removeItem(timedExamStorageKey())}catch{}}

// Orden, materias y cupos oficiales del III examen: nunca mezclar las posiciones.
const THIRD_EXAM_DISTRIBUTION=Object.freeze([
  ['Razonamiento Matemático',13],['Razonamiento Verbal',14],
  ['Cultura General',3],['Álgebra',4],['Geometría',4],['Aritmética',3],
  ['Trigonometría',3],['Física',6],['Biología',11],['Química',9],
  ['Lenguaje y Literatura',7],['Historia',4],['Geografía',4],
  ['Economía',4],['Filosofía',4],['Psicología',3],['Educación Cívica',4]
]);
const THIRD_EXAM_HISTORY_KEY='cachimbolab_third_exam_2026_ii_history_v1';
function normalizedThirdSubject(value, topic=''){
 const valueNormalized=String(value||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
 const aliases={
  'razonamiento matematico':'Razonamiento Matemático','razonamiento verbal':'Razonamiento Verbal',
  'cultura general':'Cultura General','algebra':'Álgebra','geometria':'Geometría',
  'aritmetica':'Aritmética','trigonometria':'Trigonometría','fisica':'Física',
  'biologia':'Biología','quimica':'Química','lengua':'Lengua','lenguaje':'Lengua',
  'literatura':'Literatura','historia':'Historia',
  'historia del peru':'Historia','historia universal':'Historia',
  'geografia':'Geografía','economia':'Economía','filosofia':'Filosofía',
  'psicologia':'Psicología','civica':'Educación Cívica','educacion civica':'Educación Cívica'
 };
 // Lenguaje y Literatura es una sola materia en la separata y en el simulacro.
 if(valueNormalized==='lenguaje y literatura'||valueNormalized==='lengua y literatura'||valueNormalized==='lengua'||valueNormalized==='lenguaje'||valueNormalized==='literatura')return 'Lenguaje y Literatura';
 return aliases[valueNormalized]||String(value||'').trim();
}
function thirdExamPool(){
 if(!hasService('CPU-UNSM'))return [];
 return questions.filter(q=>q.modality==='CPU-UNSM'&&!q.exam_id&&q.cycle==='2026-II'&&Number(q.week)>=11&&Number(q.week)<=16&&q.status==='published');
}
function thirdExamAvailability(){
 const pool=thirdExamPool();
 const counts=new Map();
 for(const q of pool){const subject=normalizedThirdSubject(q.subject,q.topic);if(subject)counts.set(subject,(counts.get(subject)||0)+1);}
 const missing=THIRD_EXAM_DISTRIBUTION.map(([name,required])=>({name,required,available:counts.get(name)||0})).filter(x=>x.available<x.required);
 return {pool,missing,ready:missing.length===0};
}
function thirdExamHistory(){
 try{const h=JSON.parse(localStorage.getItem(THIRD_EXAM_HISTORY_KEY+'_'+(user?.id||'anonymous'))||'[]');return Array.isArray(h)?h.slice(-12):[];}catch{return [];}
}
function saveThirdExamHistory(ids){
 try{const h=thirdExamHistory();h.push(ids);localStorage.setItem(THIRD_EXAM_HISTORY_KEY+'_'+(user?.id||'anonymous'),JSON.stringify(h.slice(-12)));}catch(error){console.warn('No se pudo conservar historial de variantes',error);}
}
function thirdExamTopic(q){
 const subject=normalizedThirdSubject(q.subject,q.topic);
 const week=Number(q.week),n=Number(q.original_number);
 const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/^\d+\s*·\s*(?:[ivxlcdm]+\.\s*)?/i,'').trim();
 const t=norm(q.topic);
 if(subject==='Álgebra'){
  if(week===16){
   if([1,2,3,4,26,27].includes(n))return 'inecuaciones';
   if([5,6,7,8,28,29].includes(n))return 'funciones';
   if([9,10,11,12,13,15,31,36].includes(n))return 'logaritmos';
   if([14,16,17,23,24,25,32,33,34,35].includes(n))return 'exponenciales y logaritmicas';
   if([18,19,20,21,22,30].includes(n))return 'matrices';
  }
  if(week>=11&&week<=15)return ['inecuaciones','funciones','logaritmos','exponenciales y logaritmicas','matrices'][week-11];
 }
 if(subject==='Razonamiento Verbal'){
  if(week===13||/conectores/.test(t))return 'conectores';
  if(week===14||/series/.test(t))return 'series verbales';
  if(/eliminaci|eliminadas/.test(t))return 'eliminacion de oraciones';
  if(/comprension/.test(t))return 'comprension lectora';
 }
 if(subject==='Cultura General'&&week===11)return 'constitucion y estado';
 if(subject==='Educación Cívica'&&week===11)return 'garantias constitucionales';
 if(!t||/^(repaso|repaso general|practica general)$/.test(t))return null;
 return t;
}
function thirdExamBalancedPick(pool,subject,amount,last,frequency){
 const groups=new Map(),seen=new Set();
 for(const q of pool){
  if(normalizedThirdSubject(q.subject,q.topic)!==subject||seen.has(q.id))continue;
  const topic=thirdExamTopic(q);if(!topic)continue;
  seen.add(q.id);
  if(!groups.has(topic))groups.set(topic,[]);
  groups.get(topic).push({q,tie:Math.random()});
 }
 const score=o=>(last.has(o.q.id)?1000:0)+(frequency.get(o.q.id)||0)*15;
 for(const g of groups.values())g.sort((a,b)=>score(a)-score(b)||a.tie-b.tie);
 const picked=[],used=new Map();
 while(picked.length<amount){
  const available=[...groups.entries()].filter(([,g])=>g.length).map(([topic,g])=>({topic,g,tie:Math.random()}));
  available.sort((a,b)=>(used.get(a.topic)||0)-(used.get(b.topic)||0)||a.tie-b.tie);
  if(!available.length)throw new Error('Faltan preguntas clasificadas por tema en '+subject);
  const {topic,g}=available[0];picked.push(g.shift().q);used.set(topic,(used.get(topic)||0)+1);
 }
 return picked;
}
function thirdExamClassifiedReady(pool){
 return THIRD_EXAM_DISTRIBUTION.every(([subject,amount])=>new Set(pool.filter(q=>normalizedThirdSubject(q.subject,q.topic)===subject&&thirdExamTopic(q)).map(q=>q.id)).size>=amount);
}
function thirdExamReviewReady(full,review){
 return thirdExamClassifiedReady(review)&&THIRD_EXAM_DISTRIBUTION.every(([subject,amount])=>{
  const topics=p=>new Set(p.filter(q=>normalizedThirdSubject(q.subject,q.topic)===subject).map(thirdExamTopic).filter(Boolean));
  const all=topics(full),only=topics(review);
  return [...all].every(t=>only.has(t));
 });
}
function makeThirdExamItems(){
 const {pool,missing}=thirdExamAvailability();
 if(missing.length)throw new Error('Faltan preguntas publicadas: '+missing.map(x=>x.name+' ('+x.available+'/'+x.required+')').join(', '));
 const previous=thirdExamHistory(),last=new Set(previous[previous.length-1]||[]);
 const frequency=new Map();
 for(const ids of previous)for(const id of ids)frequency.set(id,(frequency.get(id)||0)+1);
 const review=pool.filter(q=>Number(q.week)===16);
 const source=thirdExamReviewReady(pool,review)&&(!previous.length||!(previous[previous.length-1]||[]).every(id=>review.some(q=>q.id===id)))?review:pool;
 const selection=[];
 for(const [subject,amount] of THIRD_EXAM_DISTRIBUTION)selection.push(...thirdExamBalancedPick(source,subject,amount,last,frequency));
 if(selection.length!==100||new Set(selection.map(q=>q.id)).size!==100)throw new Error('El simulacro no cumple las 100 preguntas únicas.');
 if(previous.length&&selection.every(q=>last.has(q.id)))throw new Error('Todavía no hay suficientes preguntas distintas para generar una nueva versión del simulacro.');
 return selection;
}

const WEEKLY_CHALLENGE_DURATION=25*60*1000;
function weeklyOptions(){
 if(!hasService('CPU-UNSM'))return [];
 const groups=new Map();
 for(const q of questions){
  if(q.modality!=='CPU-UNSM'||q.status!=='published'||q.exam_id||q.cycle!=='2026-II'||!Number.isInteger(Number(q.week))||Number(q.week)<11||Number(q.week)>16)continue;
  const key=String(q.cycle)+'|'+String(q.week);
  if(!groups.has(key))groups.set(key,{cycle:q.cycle,week:Number(q.week),items:[]});
  groups.get(key).items.push(q);
 }
 return [...groups.values()].filter(x=>x.items.length).sort((a,b)=>String(b.cycle).localeCompare(String(a.cycle),'es')||b.week-a.week);
}
async function loadWeeklyHistory(){
 const {data,error}=await db.rpc('my_weekly_challenges');
 weeklyHistoryError=error?.message||'';
 weeklyHistory=error?[]:(Array.isArray(data)?data:[]);
}
function weeklyPage(){
 if(!hasService('CPU-UNSM'))return notice('El Reto Semanal requiere CPU-UNSM.',true);
 const options=weeklyOptions();
 return `<div class="card"><h2>🏆 Reto semanal · III examen CPU-UNSM 2026-II</h2><p>¡Semana hecha, semana estudiada! Practica únicamente contenidos de las semanas 11 a 16 para el tercer examen.</p><div class="learning-stats"><div><strong>${options.length}</strong><span>Semanas disponibles</span></div><div><strong>25 min</strong><span>Duración</span></div><div><strong>${weeklyHistory.length}</strong><span>Retos completados</span></div></div><p class="muted">Solo se incluyen preguntas publicadas del ciclo 2026-II, semanas 11 a 16. Las semanas sin preguntas publicadas no aparecen. Cada reto usa hasta 20 preguntas de una sola semana; la clave se muestra al entregar. Puedes repetir el reto para mejorar.</p></div><div class="card"><h3>Selecciona tu semana</h3>${options.map(x=>{const count=Math.min(20,x.items.length),old=weeklyHistory.filter(h=>h.cycle===x.cycle&&Number(h.week)===x.week);const best=old.length?Math.max(...old.map(h=>Number(h.total)?Math.round(100*Number(h.correct)/Number(h.total)):0)):null;return `<div class="listitem"><strong>${esc(x.cycle)} · Semana ${x.week}</strong><p class="muted">${x.items.length} preguntas disponibles · ${count} por intento · ${old.length} reto(s) completado(s)${best===null?'':' · Mejor: '+best+'%'}</p><button data-weekly-start="${esc(x.cycle+'|'+x.week)}">Iniciar reto</button></div>`}).join('')||'<p>Todavía no hay preguntas publicadas de las semanas 11 a 16.</p>'}</div><div class="card"><h3>📊 Historial de retos</h3>${weeklyHistoryError?`<p role="alert">${esc(weeklyHistoryError)}</p>`:weeklyHistory.length?weeklyHistory.slice(0,20).map(h=>`<div class="listitem"><strong>${esc(h.cycle)} · Semana ${Number(h.week)}</strong><p class="muted">${new Date(h.submitted_at).toLocaleString('es-PE')} · ${Number(h.correct)}/${Number(h.total)} correctas · ${Number(h.total)?Math.round(100*Number(h.correct)/Number(h.total)):0}%</p></div>`).join(''):'<p>Aún no has completado ningún reto semanal.</p>'}</div>`;
}
function bindWeeklyChallenge(){
 document.querySelectorAll('[data-weekly-start]').forEach(b=>b.onclick=()=>{
  if(!hasService('CPU-UNSM'))return;
  const [cycle,rawWeek]=b.dataset.weeklyStart.split('|'),week=Number(rawWeek);
  const x=weeklyOptions().find(v=>v.cycle===cycle&&v.week===week);
  if(!x?.items.length){alert('No hay preguntas disponibles.');return;}
  const selected=[...x.items].sort(()=>Math.random()-.5).slice(0,20),now=Date.now();
  quiz={items:selected,answers:Array(selected.length).fill(null),elapsed:Array(selected.length).fill(0),i:0,lastTick:now,deadlineAt:now+WEEKLY_CHALLENGE_DURATION,challengeCycle:cycle,challengeWeek:week,result:null};
  selectedModality='CPU-UNSM';page='quiz';saveTimedExam();render();
 });
}
async function saveWeeklyResult(){
 if(!quiz?.challengeWeek||!quiz?.result?.attempt_id)return;
 const {error}=await db.rpc('save_weekly_challenge',{p_attempt_id:quiz.result.attempt_id,p_cycle:quiz.challengeCycle,p_week:quiz.challengeWeek});
 if(error){quiz.challengeSaveError=error.message;return;}
 quiz.challengeSaveError='';await loadWeeklyHistory();
}

function quizRemaining(){return quiz?.deadlineAt?Math.max(0,quiz.deadlineAt-Date.now()):null;}
function examClock(ms){const seconds=Math.ceil(Math.max(0,ms)/1000);return [Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');}
async function submitQuizTimed(){
 if(!quiz||quiz.result||quizSubmitting)return;
 quizSubmitting=true;clearInterval(quizTimerHandle);tickQuizTime();
 const selected=document.querySelector('input[name=choice]:checked');if(selected)quiz.answers[quiz.i]=Number(selected.value);
 const b=$('nextQuiz');if(b)b.disabled=true;
 const st=$('quizError');if(st)st.textContent='Entregando y calificando...';
 const {data,error}=await db.rpc('grade_attempt',{p_answers:quiz.items.map((q,i)=>({id:q.id,selected:quiz.answers[i]}))});
 if(error){if(st)st.textContent='Error al entregar: '+error.message+'; reintenta.';if(b)b.disabled=false;quizSubmitting=false;return;}
 quiz.result=data;quizSubmitting=false;clearTimedExam();await saveWeeklyResult();await refresh();
}
const examNoticeStates=new Map();
function examAteneaNotice(deadline,remaining,clock){
 if(!deadline||!clock)return;
 const minutes=[60,30,15,5,1,0], messages=['Falta una hora para finalizar el examen.','Quedan 30 minutos para finalizar el examen.','Quedan 15 minutos para finalizar el examen.','Solo quedan 5 minutos.','Último minuto. Revisa tus respuestas.','El tiempo ha terminado.'];
 let state=examNoticeStates.get(deadline);
 if(!state){state={last:Infinity,message:'Administra tu tiempo. Atenea te avisará antes de finalizar.',muted:false};examNoticeStates.set(deadline,state);}
 let index=-1;for(let i=0;i<minutes.length;i++)if(remaining<=minutes[i]*60000&&state.last>minutes[i]*60000)index=i;
 state.last=remaining;
 let box=document.getElementById('examAteneaNotice');
 if(!box){box=document.createElement('div');box.id='examAteneaNotice';box.style.cssText='padding:10px 12px;margin:8px 0;border:1px solid #0d9488;border-radius:10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap';const label=document.createElement('span');label.setAttribute('role','status');label.id='examAteneaMessage';box.append(label);const toggle=document.createElement('button');toggle.type='button';toggle.className='secondary';toggle.textContent=state.muted?'Activar voz':'Silenciar voz';toggle.onclick=()=>{state.muted=!state.muted;toggle.textContent=state.muted?'Activar voz':'Silenciar voz';if(state.muted&&window.speechSynthesis)window.speechSynthesis.cancel();};box.append(toggle);clock.closest('p').after(box);}
 if(index>=0){state.message=messages[index];if(!state.muted&&window.speechSynthesis&&window.SpeechSynthesisUtterance){try{const voice=new SpeechSynthesisUtterance('Atenea. '+state.message);voice.lang='es-PE';window.speechSynthesis.speak(voice);}catch(e){}}}
 const label=box.querySelector('#examAteneaMessage');const message='🤖 Atenea: '+state.message;if(label.textContent!==message)label.textContent=message;
 box.style.borderColor=remaining<=300000?'#dc2626':remaining<=1800000?'#d97706':'#0d9488';
}
function bindQuizTimer(){clearInterval(quizTimerHandle);if(!quiz||quiz.result)return;quizTimerHandle=setInterval(()=>{if(!quiz||quiz.result){clearInterval(quizTimerHandle);return}tickQuizTime();const e=document.getElementById('questionTimer');if(e)e.textContent=timeFmt(quiz.elapsed[quiz.i]);const t=document.getElementById('totalTimer');if(t)t.textContent=timeFmt(quiz.elapsed.reduce((a,b)=>a+b,0));const left=document.getElementById('quizRemaining');if(left)left.textContent=examClock(quizRemaining());if(quiz.deadlineAt){examAteneaNotice(quiz.deadlineAt,quizRemaining(),left);if(quizRemaining()===0)submitQuizTimed();}},1000)}
function quizPage(){if(!quiz)return `<div class="card"><h2>Nuevo simulacro</h2><p class="muted">Se seleccionarán preguntas publicadas. Las claves no se descargan antes de enviar tus respuestas.</p><div class="field"><label>Materia</label><select id="quizSubject"><option value="">Todas</option>${[...new Set(modalityQuestions().filter(q=>!q.exam_id&&q.status==='published').map(q=>q.subject))].map(s=>`<option>${esc(s)}</option>`).join('')}</select></div>
<div class="field">
  <label>Semana del examen</label>
  <select id="quizWeek">
    <option value="">Todas las semanas</option>
    ${[...new Set(
      modalityQuestions()
        .filter(q => !q.exam_id && q.status === 'published')
        .map(q => Number(q.week))
        .filter(w => Number.isInteger(w) && w > 0)
    )]
      .sort((a, b) => a - b)
      .map(w => `<option value="${w}">Semana ${w}</option>`)
      .join('')}
  </select>
</div>
${selectedModality==='CPU-UNSM'?`<div class="card"><h3>III Examen CPU-UNSM 2026-II</h3><p>Semanas 11–16 · 100 preguntas · 2 horas y 30 minutos.</p><button id="startThirdExam" ${!thirdExamAvailability().ready?'disabled':''}>Iniciar III examen</button></div>`:''}<div class="card" style="margin-top:20px"><h3>Simulacro personalizado</h3><p class="muted small">Esta práctica es independiente del III Examen oficial de 100 preguntas. Puedes elegir una cantidad menor.</p><div class="field"><label for="quizCount">Número de preguntas de la práctica personalizada</label><input id="quizCount" type="number" min="1" max="100" value="10"></div><button id="startQuiz">Comenzar práctica personalizada</button></div></div>`;if(quiz.result){return quizReviewPage();}const q=quiz.items[quiz.i];return `<div class="exam-layout">${becaReadingPanel(q)}<div class="card exam-question"><p class="muted">Pregunta ${quiz.i+1} de ${quiz.items.length} · <strong>Tiempo de esta pregunta: <span id="questionTimer">${timeFmt(quiz.elapsed[quiz.i])}</span></strong> · Total: <span id="totalTimer">${timeFmt(quiz.elapsed.reduce((a,b)=>a+b,0))}</span>${quiz.deadlineAt?' · Tiempo restante: <strong id="quizRemaining">'+examClock(quizRemaining())+'</strong>':''}</p><h2>${esc(q.statement)}</h2>${espacioImagenPrivada(q.statement_image_path,'Imagen del enunciado')}${figuraGeometriaSemana11(q)}${q.options.map((o,i)=>`<label class="option"><input type="radio" name="choice" value="${i}" ${quiz.answers[quiz.i]===i?'checked':''}>${'ABCDE'[i]}) ${esc(o)}</label>`).join('')}${quiz.deadlineAt?'<button id="prevQuiz" class="secondary" '+(quiz.i===0?'disabled':'')+'>Anterior</button> ':''}<button id="nextQuiz">${quiz.i===quiz.items.length-1?'Entregar simulacro':'Siguiente'}</button>${quiz.deadlineAt?'<button id="deliverQuiz" class="secondary">Entregar ahora</button>':''}<p id="quizError" class="muted"></p></div></div>`}

// Corrección de simulacros: solo se muestran claves recibidas tras grade_attempt.
function quizReviewPage(){
  const result=quiz.result;
  const details=Array.isArray(result.details)?result.details:[];
  const total=Number(result.total)||quiz.items.length;
  const correct=Number(result.correct)||0;
  const blank=quiz.answers.filter(a=>a===null||a===undefined).length;
  const wrong=Math.max(0,total-correct-blank);
  const percent=total?Math.round(correct/total*100):0;
  const revision=quiz.items.map((q,i)=>{
    const d=details.find(x=>String(x.id)===String(q.id));
    const selected=quiz.answers[i];
    const blankAnswer=selected===null||selected===undefined;
    const key=Number(d?.correct_index);
    const hasKey=Boolean(d)&&Number.isInteger(key)&&key>=0&&key<q.options.length;
    const isCorrect=hasKey&&!blankAnswer&&Number(selected)===key;
    const state=blankAnswer?'Sin responder':!hasKey?'Pendiente de verificar':isCorrect?'Correcta':'Incorrecta';
    const stateColor=blankAnswer?'#64748b':isCorrect?'#2563eb':'#b91c1c';
    const options=q.options.map((option,j)=>{
      const correctOption=hasKey&&j===key;
      const wrongOption=!blankAnswer&&j===Number(selected)&&hasKey&&!isCorrect;
      const symbol=correctOption?'✓':wrongOption?'✕':'○';
      const color=correctOption?'#2563eb':wrongOption?'#b91c1c':'#64748b';
      const background=correctOption?'#eff6ff':wrongOption?'#fef2f2':'transparent';
      const annotation=correctOption?' — Respuesta correcta':wrongOption?' — Tu respuesta':'';
      return `<div style="display:flex;align-items:flex-start;gap:10px;margin:7px 0;padding:9px 11px;border-radius:9px;border:1px solid ${correctOption?'#bfdbfe':wrongOption?'#fecaca':'#e2e8f0'};background:${background}"><span aria-hidden="true" style="color:${color};font-weight:800;font-size:1.15rem;min-width:20px">${symbol}</span><span style="color:${correctOption||wrongOption?color:'inherit'}">${'ABCDE'[j]}) ${esc(option)}${annotation}</span></div>`;
    }).join('');
    const explanation=typeof d?.explanation==='string'?d.explanation.trim():'';
    const solutionImage=q.solution_image_path;
    const explanationHtml=explanation?`<p style="white-space:pre-wrap;line-height:1.75">${esc(explanation)}</p>`:(!solutionImage?'<p class="muted">Todavía no se ha registrado un desarrollo paso a paso para esta pregunta.</p>':'');
    return `<div class="listitem"><p class="muted small">Pregunta ${i+1} · ${esc(q.subject||'')} · Semana ${esc(q.week??'—')}</p><strong>${esc(q.statement)}</strong>${becaReadingPanel(q)}${espacioImagenPrivada(q.statement_image_path,'Imagen del enunciado')}${figuraGeometriaSemana11(q)}<p style="font-weight:700;color:${stateColor}">${blankAnswer?'○':isCorrect?'✓':'✕'} ${esc(state)}</p>${options}${!hasKey?'<p class="muted">No se recibió una clave válida para esta pregunta. Consulta al administrador.</p>':''}<details style="margin-top:12px" ${explanation||solutionImage?'':'open'}><summary style="cursor:pointer;font-weight:700">Ver desarrollo paso a paso</summary><div class="card" style="margin-top:10px">${explanationHtml}${espacioImagenPrivada(solutionImage,'Imagen de la solución')}</div></details></div>`;
  }).join('');
  const times=quiz.elapsed||[];const totalTime=times.reduce((a,b)=>a+b,0);const timeSummary=`<p><strong>Tiempo total medido:</strong> ${timeFmt(totalTime)} · <strong>Promedio por pregunta:</strong> ${timeFmt(total?totalTime/total:0)}</p><details><summary>Ver tiempo por pregunta</summary><div class="time-grid">${times.map((ms,i)=>`<span>Pregunta ${i+1}: <strong>${timeFmt(ms)}</strong></span>`).join('')}</div></details>`;
  return `<div class="card"><h2>${quiz.challengeWeek?'🏆 Resultado del reto semanal · Semana '+quiz.challengeWeek:'Resultado del simulacro'}</h2><div class="stat">${correct}/${total}</div><p>${percent}% de aciertos</p>${timeSummary}<p><strong style="color:#2563eb">✓ ${correct} correctas</strong> · <strong style="color:#b91c1c">✕ ${wrong} incorrectas</strong> · <strong style="color:#64748b">○ ${blank} en blanco</strong></p><p class="muted small">Las soluciones se muestran únicamente después de entregar.</p>${quiz.challengeSaveError?`<p role="alert">La calificación se guardó, pero no se pudo registrar el reto en el historial: ${esc(quiz.challengeSaveError)} <button id="retrySaveWeekly" class="secondary">Reintentar registro</button></p>`:''}<button id="restartQuiz">${quiz.challengeWeek?'Volver a retos semanales':'Otro simulacro'}</button></div><div class="card"><h2>Revisión de respuestas</h2>${revision}</div>`;
}

// La respuesta correcta nunca se obtiene antes de comprobar la pregunta en Supabase.
function practicePage(){
  const published=modalityQuestions().filter(q=>!q.exam_id&&q.status==='published');
  if(!practice)return `<div class="card"><h2>📚 Estudia y practica · ${selectedModality==='BECA18'?'Beca 18':'CPU-UNSM'}</h2><p class="muted">Elige una materia y una semana. Marca tu alternativa, comprueba si es correcta y aprende con la explicación. Tus respuestas se guardan en Supabase.</p><div class="field"><label>Materia</label><select id="practiceSubject"><option value="">Todas las materias</option>${[...new Set(published.map(q=>q.subject))].sort().map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></div><div class="field"><label>Semana</label><select id="practiceWeek"><option value="">Todas las semanas</option>${[...new Set(published.filter(q=>q.week!=null).map(q=>q.week))].sort((a,b)=>a-b).map(w=>`<option value="${w}">Semana ${w}</option>`).join('')}</select></div><div class="actions">${selectedModality==='CPU-UNSM'?'<button type="button" class="secondary" id="goLessonFromPractice">📖 Ir a la lección de esta semana</button>':''}<button id="startPractice" ${published.length?'':'disabled'}>Comenzar práctica</button><button id="reviewPractice" class="secondary">Repasar mis errores</button></div><p id="practiceStatus" class="muted">${published.length?`${published.length} pregunta(s) publicada(s) disponible(s).`:'Todavía no hay preguntas publicadas.'}</p></div>`;
  const q=practice.items[practice.i];
  if(!q)return `<div class="card"><h2>Práctica finalizada</h2><p>Has completado ${practice.items.length} pregunta(s).</p><p>Aciertos en esta sesión: <strong>${practice.hits}/${practice.items.length}</strong></p><button id="finishPractice">Volver al inicio de práctica</button></div>`;
  const d=practice.feedback;
  return `<div class="exam-layout">${becaReadingPanel(q)}<div class="card exam-question"><p class="muted">Pregunta ${practice.i+1} de ${practice.items.length} · ${esc(q.subject)} · Semana ${esc(q.week)}</p><h2>${esc(q.statement)}</h2>${espacioImagenPrivada(q.statement_image_path,'Imagen del enunciado')}${figuraGeometriaSemana11(q)}${q.options.map((o,i)=>`<label class="option" ${d&&i===Number(d.correct_index)?'style="background:#e7f3ff;border-color:#1874c7;color:#1874c7"':d&&i===practice.selected?'style="background:#fff0f0;border-color:#c83b49;color:#c83b49"':''}><input type="radio" name="practiceChoice" value="${i}" ${d?'disabled':''} ${practice.selected===i?'checked':''}>${'ABCDE'[i]}) ${esc(o)}${d&&i===Number(d.correct_index)?'<strong aria-label="Respuesta correcta" style="color:#1874c7;margin-left:auto">✓</strong>':d&&i===practice.selected?'<strong aria-label="Respuesta incorrecta" style="color:#c83b49;margin-left:auto">✗</strong>':''}</label>`).join('')}${!d?`<button id="checkPractice">Comprobar respuesta</button>`:`<div class="card"><h3 role="status" style="color:${d.is_correct?'#1874c7':'#c83b49'}">${d.is_correct?'✓ ¡Respuesta correcta!':'✗ Respuesta incorrecta'}</h3><p>Tu respuesta: ${practice.selected===null?'Sin responder':`${'ABCDE'[practice.selected]}) ${esc(q.options[practice.selected])}`}</p><p><strong>Respuesta correcta: ${'ABCDE'[d.correct_index]}) ${esc(q.options[d.correct_index])}</strong></p><h3>Desarrollo paso a paso</h3><p style="white-space:pre-wrap">${esc(d.explanation?.trim()||(q.solution_image_path?'':'Todavía no se ha registrado una explicación para esta pregunta.'))}</p>${espacioImagenPrivada(q.solution_image_path,'Imagen de la solución')}</div><button id="nextPractice">${practice.i===practice.items.length-1?'Ver resumen':'Siguiente pregunta'}</button>`}<p id="practiceError" class="muted"></p></div></div>`;
}
async function startPractice(items){
  if(!items.length){$('practiceStatus').textContent='No hay preguntas disponibles con este criterio.';return}
  practice={items:[...items].sort(()=>Math.random()-.5),i:0,selected:null,feedback:null,hits:0};render();
}
function bindPractice(){
  $('goLessonFromPractice')?.addEventListener('click',openCPULessonFromPractice);
 if($('startPractice'))$('startPractice').onclick=()=>{const subject=$('practiceSubject').value,week=$('practiceWeek').value;startPractice(
questions.filter(q=>!q.exam_id&&q.modality===selectedModality&&q.status==='published'
&&(!subject||q.subject===subject)&&(!week||String(q.week)===week)))};
  if($('reviewPractice'))$('reviewPractice').onclick=async()=>{
    const button=$('reviewPractice');button.disabled=true;$('practiceStatus').textContent='Buscando tus preguntas pendientes...';
    const {data,error}=await db.rpc('questions_to_review',{p_limit:100});
    if(error){$('practiceStatus').textContent='No se pudo consultar el repaso: '+error.message;button.disabled=false;return}
    const ids=new Set((data||[]).map(x=>x.question_id));const items=
questions.filter(q=>!q.exam_id&&q.modality===selectedModality&&q.status==='published'&&ids.has(q.id))
;
    if(!items.length){$('practiceStatus').textContent='No tienes preguntas pendientes de repaso. ¡Buen trabajo!';button.disabled=false;return}
    startPractice(items);
  };
  if($('checkPractice'))$('checkPractice').onclick=async()=>{
    const selected=document.querySelector('input[name="practiceChoice"]:checked');
    if(!selected){$('practiceError').textContent='Selecciona una alternativa antes de comprobar.';return}
    const button=$('checkPractice');button.disabled=true;$('practiceError').textContent='Comprobando...';
    const answer=Number(selected.value),q=practice.items[practice.i];
    const {data,error}=await db.rpc('check_practice_answer',{p_question_id:q.id,p_selected_index:answer});
    if(error){$('practiceError').textContent='No se pudo comprobar: '+error.message;button.disabled=false;return}
    practice.selected=answer;practice.feedback=data;if(data.is_correct)practice.hits++;await loadLearningProgress();render();
  };
  if($('nextPractice'))$('nextPractice').onclick=()=>{practice.i++;practice.selected=null;practice.feedback=null;render()};
  if($('finishPractice'))$('finishPractice').onclick=()=>{practice=null;render()};
}


async function loadLearningProgress(){
 const {data,error}=await db.rpc('student_progress_overview');
 learningProgressError=error?.message||data?.error||'';
 learningProgress=learningProgressError?null:(data||null);
}
const progressSubjects=()=>Array.isArray(learningProgress?.by_subject)?learningProgress.by_subject.filter(x=>hasService(x.modality)):[];
const progressErrors=()=>Array.isArray(learningProgress?.review)?learningProgress.review.filter(x=>hasService(x.modality)):[];
const percent=(correct,total)=>total?Math.round(100*Number(correct)/Number(total)):0;
function progressSnapshot(){
 if(learningProgressError)return '<div class="card"><p>Tu progreso está temporalmente indisponible.</p></div>';
 const n=Number(learningProgress?.total)||0,c=Number(learningProgress?.correct)||0,errors=progressErrors().length;
 return `<div class="card"><h2>📈 Tu progreso académico</h2><p class="muted">Cada pregunta se cuenta una sola vez, usando la respuesta más reciente.</p><div class="learning-stats"><div><strong>${n}</strong><span>Preguntas trabajadas</span></div><div><strong>${percent(c,n)}%</strong><span>Acierto actual</span></div><div><strong>${errors}</strong><span>Por repasar</span></div></div><div class="actions"><button class="secondary" id="goProgress">Ver progreso por materia</button><button class="secondary" id="goMistakes">Mis errores</button></div></div>`;
}
function progressPage(){
 if(learningProgressError)return notice('No se pudo cargar tu progreso: '+learningProgressError,true);
 const n=Number(learningProgress?.total)||0,c=Number(learningProgress?.correct)||0;
 if(!n)return '<div class="card"><h2>📈 Mi progreso</h2><p>Todavía no has practicado preguntas registradas. Comienza una práctica o simulacro.</p><button id="progressStart">Comenzar práctica</button></div>';
 const subjects=progressSubjects().sort((a,b)=>percent(a.correct,a.total)-percent(b.correct,b.total));
 return `<div class="card"><h2>📈 Mi progreso</h2><p>Las estadísticas provienen de tus prácticas y simulacros. Se considera la última respuesta de cada pregunta.</p><div class="learning-stats"><div><strong>${n}</strong><span>Preguntas distintas</span></div><div><strong>${c}</strong><span>Dominadas actualmente</span></div><div><strong>${percent(c,n)}%</strong><span>Aciertos</span></div></div></div><div class="card"><h3>Tu rendimiento por materia</h3>${subjects.map(x=>{const p=percent(x.correct,x.total);return `<div class="learning-row"><div class="learning-row-head"><strong>${esc(x.subject)}</strong><span>${esc(x.modality==='BECA18'?'Beca 18':'CPU-UNSM')} · ${x.correct}/${x.total} · ${p}%</span></div><div class="learning-track"><div class="learning-fill" style="width:${p}%"></div></div><button class="secondary" data-progress-modality="${esc(x.modality)}" data-progress-subject="${esc(x.subject)}">Practicar materia</button></div>`}).join('')}</div><div class="card"><h3>💡 Recomendación de estudio</h3><p>Refuerza primero <strong>${esc(subjects[0]?.subject||'las materias pendientes')}</strong>. Esta sugerencia se basa en tu porcentaje de respuestas correctas; no sustituye la orientación docente.</p><button id="goMistakes" class="secondary">Repasar mis errores</button></div>`;
}
function mistakesPage(){
 if(learningProgressError)return notice('No se pudieron cargar los errores: '+learningProgressError,true);
 // Mantener separados los errores de CPU-UNSM y Beca 18 según el apartado activo.
 const modality=selectedModality==='BECA18'?'BECA18':'CPU-UNSM';
 const errors=progressErrors().filter(x=>x.modality===modality);
 const visible=new Map(questions.filter(q=>q.status==='published'&&!q.exam_id&&q.modality===modality&&hasService(q.modality)).map(q=>[q.id,q]));
 const retry=errors.filter(x=>visible.has(x.id));
 const label=modality==='BECA18'?'Beca 18':'CPU-UNSM';
 return `<div class="card"><h2>🧠 Mis errores · ${label}</h2><p>Preguntas cuya última respuesta fue incorrecta. Para ver la solución tendrás que responder otra vez.</p><div class="learning-stats"><div><strong>${errors.length}</strong><span>Pendientes de repaso</span></div><div><strong>${retry.length}</strong><span>Disponibles para practicar</span></div></div><div class="actions"><button data-retry-modality="${modality}" ${retry.length?'':'disabled'}>Repasar ${label}</button><button id="goProgress" class="secondary">Ver progreso</button></div></div><div class="card"><h3>Mis preguntas por reforzar · ${label}</h3>${errors.length?errors.slice(0,80).map(x=>`<div class="listitem"><strong>${esc(x.subject)}</strong><p class="muted">${esc(x.topic||'Tema general')}${x.week?' · Semana '+esc(x.week):''}</p>${visible.has(x.id)?`<button class="secondary" data-retry-question="${esc(x.id)}">Volver a resolver</button>`:'<p class="muted small">Disponible en historial de examen; no en práctica inmediata.</p>'}</div>`).join(''):'<p>¡Buen trabajo! No tienes preguntas pendientes según tu último intento.</p>'}${errors.length>80?'<p>Se muestran las primeras 80 preguntas pendientes.</p>':''}</div>`;
}

function bindProgress(){
 $('goProgress')?.addEventListener('click',()=>{page='progress';render()});
 $('goMistakes')?.addEventListener('click',()=>{page='mistakes';render()});
 $('progressStart')?.addEventListener('click',()=>{page='practice';render()});
 function practiceItems(items){if(!items.length)return;selectedModality=items[0].modality;page='practice';practice=null;startPractice(items.filter(x=>x.modality===selectedModality));}
 document.querySelectorAll('[data-progress-modality]').forEach(b=>b.addEventListener('click',()=>{
  const items=questions.filter(q=>q.status==='published'&&!q.exam_id&&q.modality===b.dataset.progressModality&&q.subject===b.dataset.progressSubject&&hasService(q.modality));
  if(items.length)practiceItems(items);else{selectedModality=b.dataset.progressModality;page='practice';render();}
 }));
 document.querySelectorAll('[data-retry-modality]').forEach(b=>b.addEventListener('click',()=>{
  const modality=b.dataset.retryModality;
  const ids=new Set(progressErrors().filter(x=>x.modality===modality).map(x=>x.id));
  practiceItems(questions.filter(q=>ids.has(q.id)&&q.modality===modality&&q.status==='published'&&!q.exam_id&&hasService(q.modality)));
 }));
 document.querySelectorAll('[data-retry-question]').forEach(b=>b.addEventListener('click',()=>{
  const q=questions.find(x=>x.id===b.dataset.retryQuestion&&x.status==='published'&&!x.exam_id&&hasService(x.modality));
  if(q)practiceItems([q]);
 }));
}

function results(){return `<div class="card"><h2>Mis resultados</h2>${attempts.map(a=>`<div class="listitem"><strong>${new Date(a.submitted_at).toLocaleString('es-PE')}</strong> · ${a.correct}/${a.total} (${Math.round(100*a.correct/a.total)}%)</div>`).join('')||'<p>Todavía no hay resultados.</p>'}</div>`}
function manage(){
  if(!teacher()) return notice('Acceso exclusivo para docentes',true);

  return `<div class="card">
    <h2>Registrar pregunta original</h2>
    <p class="muted">Conserva ciclo, semana, número y página. La pregunta se guarda como borrador para revisión administrativa.</p>

    <form id="questionForm">
      <div class="form-grid">
        
<div class="field">
  <label>Modalidad de preparación</label>
  <select name="modality" required>
    <option value="CPU-UNSM">🎓 CPU-UNSM</option>
    <option value="BECA18">🏆 Beca 18</option>
  </select>
</div>
        <div class="field"><label>Ciclo</label><input name="cycle" value="2026-II" required></div>
        <div class="field"><label>Semana</label><input name="week" type="number" min="1" max="60" value="9" required></div>
        <div class="field"><label>Materia</label><input name="subject" required></div>
        <div class="field"><label>Tema</label><input name="topic" required></div>
        <div class="field"><label>Página</label><input name="page" type="number" min="1"></div>
        <div class="field"><label>Número original</label><input name="number" type="number" min="1"></div>
      </div>

      <div class="field">
        <label>Enunciado</label>
        <textarea name="statement" required></textarea>
        <p id="duplicateStatus" class="muted small" role="status" aria-live="polite"></p>
      </div>

      <div class="field">
        <label>Imagen del enunciado (opcional)</label>
        <input type="file" name="statementImage" accept="image/png,image/jpeg,image/webp">
        <p class="muted small">PNG, JPG o WEBP. Máximo 5 MB.</p>
      </div>

      ${'ABCDE'.split('').map(x=>`<div class="field" data-option-letter="${x}"><label>Alternativa ${x}</label><input name="option${x}" required></div>`).join('')}

      <div class="field">
        <label>Clave propuesta</label>
        <select name="correct">
          ${'ABCDE'.split('').map((x,i)=>`<option value="${i}">${x}</option>`).join('')}
        </select>
      </div>

      <div class="field">
        <label>Explicación</label>
        <textarea name="explanation"></textarea>
      </div>

      <div class="field">
        <label>Imagen de la solución (opcional)</label>
        <input type="file" name="solutionImage" accept="image/png,image/jpeg,image/webp">
        <p class="muted small">PNG, JPG o WEBP. Máximo 5 MB.</p>
      </div>


      <button type="submit">Guardar en Supabase</button>
    </form>

    <p id="saveStatus"></p>
  </div>`;
}

// Importador CSV: la revisión se realiza ANTES de guardar, sin acceso directo a answer_keys.
const BULK_HEADERS=['cycle','week','subject','topic','page','original_number','statement','option_a','option_b','option_c','option_d','option_e','correct','explanation','source'];
function parseBulkCsv(text){
  const rows=[];let row=[],cell='',quoted=false;
  text=String(text).replace(/^\uFEFF/,'');
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){if(c==='"'&&text[i+1]==='"'){cell+='"';i++}else if(c==='"')quoted=false;else cell+=c}
    else if(c==='"'){if(cell!=='')throw Error('Comillas incorrectas cerca de la fila '+(rows.length+1));quoted=true}
    else if(c===','){row.push(cell);cell=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell=''}
    else cell+=c;
  }
  if(quoted)throw Error('Hay comillas sin cerrar en el archivo CSV.');
  row.push(cell);if(row.some(v=>v.trim()))rows.push(row);
  return rows;
}
function bulkFingerprint(q){return normalizarEnunciado(q.statement)}
function validateBulkRow(r){
  const errs=[],required=['cycle','week','subject','topic','statement','option_a','option_b','option_c','option_d','option_e','correct'];
  for(const f of required)if(!String(r[f]||'').trim())errs.push('Falta '+f);
  if(r.cycle.trim().length>100)errs.push('Ciclo muy largo');
  if(r.subject.trim().length>120||r.topic.trim().length>200)errs.push('Materia o tema demasiado largo');
  if(!/^\d+$/.test(r.week.trim())||Number(r.week)<1||Number(r.week)>60)errs.push('Semana inválida (1 a 60)');
  for(const f of ['page','original_number'])if(r[f].trim()&&(!/^\d+$/.test(r[f].trim())||Number(r[f])<1))errs.push(f+' debe ser positivo');
  if(!/^[ABCDE]$/i.test(r.correct.trim()))errs.push('Clave debe ser A, B, C, D o E');
  return errs;
}
function bulkPage(){
  if(!teacher())return notice('Acceso exclusivo para docentes',true);
  const valid=bulkRows.filter(r=>!r.errors.length).length;
  const invalid=bulkRows.length-valid;
  return `<div class="card"><h2>Carga masiva desde CSV</h2>
    <p>Nota: esta plantilla CSV todavía exige cinco alternativas. Para preguntas originales de Beca 18 con cuatro alternativas, utiliza el formulario individual o la importación SQL ya realizada.</p><p>Importa preguntas de la modalidad seleccionada sin registrarlas una por una. Prepara un CSV con la plantilla, revisa la vista previa y guarda únicamente las filas válidas. <strong>Todas se guardan como borradores</strong>: ninguna se publica automáticamente.</p>
    <p><a href="plantilla_preguntas.csv" download>Descargar plantilla CSV</a> · <span class="muted">Puedes editarla con Excel y guardarla como CSV UTF-8 (delimitado por comas).</span></p>
    
<div class="field">
  <label>Modalidad de las preguntas del CSV</label>
  <select id="bulkModality">
    <option value="CPU-UNSM">🎓 CPU-UNSM</option>
    <option value="BECA18">🏆 Beca 18</option>
  </select>
</div>
    <div class="field"><label>Selecciona tu archivo CSV</label><input id="bulkFile" type="file" accept=".csv,text/csv" ${bulkBusy?'disabled':''}></div>
    <p id="bulkStatus" class="muted" aria-live="polite">${bulkRows.length?`${bulkRows.length} filas analizadas: ${valid} listas, ${invalid} con observaciones.`:'Aún no se ha seleccionado un archivo.'}</p>
    <div class="actions"><button id="bulkImport" ${!valid||bulkBusy?'disabled':''}>Guardar ${valid} preguntas como borradores</button><button id="bulkClear" class="secondary" ${bulkBusy?'disabled':''}>Limpiar vista previa</button></div>
    <p class="muted small">No incluyas claves secretas de Supabase. El importador usa tu sesión y la función segura rpc('save_question'. La clave de cada pregunta es obligatoria para guardarla, pero debe revisarse antes de publicarla.</p>
  </div>
  ${bulkRows.length?`<div class="card"><h2>Vista previa</h2><p class="muted">Se muestran las primeras 30 filas. Corrige el CSV y vuelve a seleccionarlo si encuentras errores.</p>
  ${bulkRows.slice(0,30).map(r=>`<div class="listitem"><strong>Fila ${r.line} · ${esc(r.subject)} · Semana ${esc(r.week)} · N.º ${esc(r.original_number||'—')}</strong> <span class="tag">${r.errors.length?'Revisar':'Lista'}</span><p>${esc(r.statement).slice(0,450)}</p><p class="small">Clave propuesta: ${esc(r.correct)}</p>${r.errors.length?`<p style="color:#b45309">${esc(r.errors.join('; '))}</p>`:''}</div>`).join('')}</div>`:''}`;
}
function bindBulk(){
  const file=$('bulkFile'),status=$('bulkStatus');
  file.onchange=async()=>{
    if(!file.files.length)return;
    try{
      if(file.files[0].size>5*1024*1024)throw Error('El archivo supera 5 MB. Divídelo en varios CSV.');
      const matrix=parseBulkCsv(await file.files[0].text());
      if(!matrix.length)throw Error('El CSV está vacío.');
      const header=matrix.shift().map(x=>x.trim().toLowerCase());
      if(header.join('|')!==BULK_HEADERS.join('|'))throw Error('Las columnas no coinciden con la plantilla. Descarga la plantilla y conserva el orden de los encabezados.');
      if(matrix.length>500)throw Error('Máximo 500 preguntas por archivo. Divide el CSV.');
      const seen=new Set(questions.map(bulkFingerprint));
      bulkRows=matrix.map((values,i)=>{
        const r={line:i+2};BULK_HEADERS.forEach((h,j)=>r[h]=String(values[j]??'').trim());
        r.errors=validateBulkRow(r);
        if(values.length!==BULK_HEADERS.length)r.errors.push('Número de columnas incorrecto');
        const fp=bulkFingerprint(r);if(seen.has(fp))r.errors.push('Posible duplicado (ya existe o está repetida en el CSV)');seen.add(fp);
        return r;
      });
      render();
    }catch(e){bulkRows=[];render();$('bulkStatus').textContent='No se pudo leer: '+e.message}
  };
  $('bulkClear').onclick=()=>{bulkRows=[];render()};
  $('bulkImport').onclick=async()=>{
    if(bulkBusy||!confirm('¿Guardar las preguntas válidas como borradores en Supabase? No se publicarán automáticamente.'))return;
    const button=$('bulkImport');button.disabled=true;$('bulkClear').disabled=true;file.disabled=true;bulkBusy=true;
    const rows=bulkRows.filter(r=>!r.errors.length);let saved=0;const failures=[];
     const importModality=$('bulkModality').value;
    for(let i=0;i<rows.length;i++){
      const r=rows[i];status.textContent=`Comprobando ${i+1} de ${rows.length}... (${saved} guardadas)`;
      let existente;
      try{existente=await buscarPreguntaDuplicada(r.statement);}
      catch(e){failures.push(`Fila ${r.line}: ${e.message}`);continue;}
      if(existente){failures.push(`Fila ${r.line}: ${mensajeDuplicado(existente)}`);continue;}
      const {error}=await db.rpc('save_question_by_modality',{
  p_modality:importModality,
  p_cycle:r.cycle,p_week:Number(r.week),p_subject:r.subject,p_topic:r.topic,

        p_page:r.page?Number(r.page):null,p_number:r.original_number?Number(r.original_number):null,
        p_statement:r.statement,p_options:['a','b','c','d','e'].map(x=>r['option_'+x]),
        p_source:r.source,p_correct:'ABCDE'.indexOf(r.correct.toUpperCase()),p_explanation:r.explanation
      });
      if(error)failures.push(`Fila ${r.line}: ${errorDuplicado(error)?'Esta pregunta ya existe en el banco.':error.message}`);else{saved++;r.errors.push('Guardada en Supabase');}
    }
    bulkBusy=false;await refresh();
    const result=$('bulkStatus');if(result)result.textContent=`Finalizado: ${saved} guardadas como borrador; ${failures.length} fallidas. ${failures.slice(0,5).join(' | ')}`;
    const importButton=$('bulkImport');if(importButton)importButton.disabled=true;
  };
}


// Panel protegido: las claves se consultan solo mediante RPC autorizadas.
const admin=()=>profile?.role==='admin';
// Clasificación visual compatible con los registros actuales, sin modificar Supabase.
const examById=id=>exams.find(e=>e.id===id);
const esExamenCPU=q=>Boolean(q.exam_id);
const etiquetaOrigen=q=>q.exam_id?(examById(q.exam_id)?.title||'Examen registrado'):(q.week==null?'Semana sin asignar':`Semana ${q.week}`);
const coincideOrigen=(q,f)=>!f||(f.startsWith('exam-')?q.exam_id===f.slice(5):f==='unassigned'?!q.exam_id&&q.week==null:f.startsWith('week-')&&!q.exam_id&&String(q.week)===f.slice(5));
// Orden estable por numeración original; los números no asignados van al final.
// Para vistas mixtas, primero se agrupa por origen (examen o separata).
const numeroOriginal=q=>{const n=Number(q.original_number);return Number.isInteger(n)&&n>0?n:Number.MAX_SAFE_INTEGER;};
const ordenarPreguntasPorNumero=(a,b)=>numeroOriginal(a)-numeroOriginal(b)||String(a.subject||'').localeCompare(String(b.subject||''),'es')||String(a.id||'').localeCompare(String(b.id||''));
const ordenarPreguntasPorOrigenYNumero=(a,b)=>{
 const origenA=a.exam_id?'exam-'+a.exam_id:'week-'+String(a.cycle||'')+'-'+String(a.week??'');
 const origenB=b.exam_id?'exam-'+b.exam_id:'week-'+String(b.cycle||'')+'-'+String(b.week??'');
 return origenA.localeCompare(origenB,'es',{numeric:true})||ordenarPreguntasPorNumero(a,b);
};
function reviewPage(){
 if(!teacher())return notice('Acceso exclusivo para docentes',true);
 if(selectedModality==='CPU-UNSM'&&!relationLoaded&&!relationBusy)queueMicrotask(loadRelations);
 const subjects=[...new Set([...modalityQuestions().filter(q=>reviewFilter.week?.startsWith('exam-')?q.exam_id===reviewFilter.week.slice(5):!q.exam_id).map(q=>q.subject),...(selectedModality==='CPU-UNSM'&&!reviewFilter.week?.startsWith('exam-')?['Razonamiento Verbal']:[])])].sort();
 const weeks=[...new Set([...modalityQuestions().filter(q=>!esExamenCPU(q)&&q.week!=null).map(q=>q.week),...(selectedModality==='CPU-UNSM'?[6]:[])])].sort((a,b)=>a-b);
 const examOptions=exams.filter(e=>modalityQuestions().some(q=>q.exam_id===e.id));
 const hasUnassigned=modalityQuestions().some(q=>q.week==null&&!esExamenCPU(q));
 const opts=(values,current)=>values.map(v=>`<option value="${esc(v)}" ${String(v)===String(current)?'selected':''}>${esc(v)}</option>`).join('');
 const topics=[...new Set([...modalityQuestions().filter(q=>(!reviewFilter.subject||q.subject===reviewFilter.subject)&&coincideOrigen(q,reviewFilter.week)).map(q=>q.topic).filter(Boolean),...(selectedModality==='CPU-UNSM'&&(!reviewFilter.subject||reviewFilter.subject==='Razonamiento Verbal')?relationItems.filter(q=>!reviewFilter.week||(reviewFilter.week.startsWith('week-')&&String(q.semana)===reviewFilter.week.slice(5))).map(q=>q.titulo).filter(Boolean):[])])].sort((a,b)=>a.localeCompare(b,'es',{numeric:true}));
 const filtered=modalityQuestions().filter(q=>(!reviewFilter.subject||q.subject===reviewFilter.subject)&&coincideOrigen(q,reviewFilter.week)&&(!reviewFilter.topic||q.topic===reviewFilter.topic)&&(!reviewFilter.status||q.status===reviewFilter.status)).sort(reviewFilter.week?ordenarPreguntasPorNumero:ordenarPreguntasPorOrigenYNumero);
 const detail=reviewSelected;
 const rels=selectedModality==='CPU-UNSM'?relationItems.filter(q=>(!reviewFilter.subject||reviewFilter.subject==='Razonamiento Verbal')&&(!reviewFilter.week||(reviewFilter.week.startsWith('week-')&&String(q.semana)===reviewFilter.week.slice(5)))&&(!reviewFilter.topic||q.titulo===reviewFilter.topic)&&(!reviewFilter.status||(q.estado==='borrador'?'draft':q.estado==='publicado'?'published':q.estado==='revision'?'review':q.estado)===reviewFilter.status)):[];
 return `<div class="card"><h2>Revisión y publicación</h2>${admin()&&selectedModality==='BECA18'?'<div class="notice" style="padding:14px;border-radius:10px;background:#eaf6fc;border:1px solid #b9d9ea;margin:14px 0"><strong>📚 Editor de exámenes anteriores Beca 18 (2023–2025)</strong><p>Corrige lecturas, preguntas, respuestas e imágenes. Los borradores se revisan aquí y se publican en Supabase privado.</p><a href="beca18-editor.html" target="_blank" rel="noopener" style="display:inline-block;background:#087d9a;color:white;text-decoration:none;border-radius:8px;padding:11px 15px;font-weight:700">✏️ Abrir editor de textos, preguntas e imágenes ↗</a></div>':''}<p class="muted">Las preguntas importadas permanecen en borrador hasta su aprobación. ${admin()?'Tu cuenta tiene permisos de administrador.':'Puedes enviar borradores a revisión; solo un administrador puede publicarlos.'}</p><div class="field"><label for="reviewModality">Modalidad de preparación</label><select id="reviewModality"><option value="CPU-UNSM" ${selectedModality==='CPU-UNSM'?'selected':''}>🎓 CPU-UNSM</option><option value="BECA18" ${selectedModality==='BECA18'?'selected':''}>🏆 Beca 18</option></select></div><div class="filters"><select id="reviewSubject"><option value="">Todas las materias</option>${opts(subjects,reviewFilter.subject)}</select><select id="reviewWeek"><option value="">Todos los materiales</option>${examOptions.map(e=>`<option value="exam-${esc(e.id)}" ${reviewFilter.week===`exam-${e.id}`?'selected':''}>${esc(e.title)}</option>`).join('')}${weeks.map(w=>`<option value="week-${w}" ${`week-${w}`===reviewFilter.week?'selected':''}>Separata · Semana ${w}</option>`).join('')}${hasUnassigned?`<option value="unassigned" ${reviewFilter.week==='unassigned'?'selected':''}>Sin clasificar</option>`:''}</select>${reviewFilter.subject?`<select id="reviewTopic" aria-label="Filtrar por tema"><option value="">Todos los temas</option>${opts(topics,reviewFilter.topic)}</select>`:'' }<select id="reviewStatus"><option value="">Todos los estados</option>${opts(['draft','review','published'],reviewFilter.status)}</select></div><p class="muted small">${filtered.length+rels.length} preguntas encontradas · ${modalityQuestions().filter(q=>q.status==='draft').length} borradores · ${modalityQuestions().filter(q=>q.status==='review').length} en revisión · ${modalityQuestions().filter(q=>!q.exam_id&&q.status==='published').length} publicadas</p><div id="reviewMessage" class="muted" role="status"></div>${bancoCargando?'<p class="muted" role="status">⏳ Cargando las preguntas. No es necesario actualizar la página; la lista aparecerá automáticamente.</p>':questionsError?'<p class="muted" role="alert">'+esc(questionsError)+'</p>':''}${[...rels.map(q=>({type:'relation',q,group:Number((q.titulo||'').match(/^\d+/)?.[0])||99,n:Number(q.numero_original)||0})),...filtered.map(q=>({type:'question',q,group:Number((q.topic||'').match(/^\d+/)?.[0])||99,n:numeroOriginal(q)}))].sort((a,b)=>a.group-b.group||a.n-b.n).map(({type,q})=>type==='relation'?`<div class="listitem"><strong>Razonamiento Verbal · Semana ${Number(q.semana)||6} · ${esc(q.titulo)}</strong> <span class="tag">${esc(q.estado)}</span><p>Actividad de relacionar · ${Number(q.total_relaciones)||0} relaciones</p><button class="secondary" data-relation-review="${esc(q.id)}">Revisar pregunta</button></div>`:`<div class="listitem"><strong>${esc(q.subject)}${q.subject==='Razonamiento Verbal'&&q.topic?' · '+esc(q.topic):''} · ${esc(etiquetaOrigen(q))} · N.º ${q.original_number??'—'}</strong> <span class="tag">${esc(q.status)}</span><p>${esc(q.statement)}</p>${espacioImagenPrivada(q.statement_image_path,'Imagen del enunciado')}${figuraGeometriaSemana11(q)}<button class="secondary" data-review-id="${q.id}">Revisar pregunta</button></div>`).join('')}${!filtered.length&&!rels.length?'<p>No hay preguntas con estos filtros.</p>':''}${relationError?`<p style="color:#b91c1c">${esc(relationError)}</p>`:''}</div><div id="reviewDetail">${relationReview?relationReviewDetail(relationReview):(detail?reviewDetail(detail):'')}</div>`;
}
function reviewDetail(q){
 const editable=q.status!=='published'||admin();
 const letters='ABCDE'.slice(0,Array.isArray(q.options)&&q.options.length===4?4:5);
 return `<div class="card"><h2>Pregunta N.º ${q.original_number??'—'} · ${esc(q.status)}</h2><p class="muted small">Materia: ${esc(q.subject)} · ${esc(etiquetaOrigen(q))}</p>${becaReadingPanel(q)}<form id="reviewForm"><div class="form-grid"><div class="field"><label>Ciclo</label><input name="cycle" value="${esc(q.cycle)}" required ${editable?'':'disabled'}></div><div class="field"><label>Semana</label><input type="number" name="week" min="1" max="60" value="${q.week??''}" ${q.exam_id?'disabled':'required'} ${editable?'':'disabled'}></div><div class="field"><label>Materia</label><input name="subject" value="${esc(q.subject)}" required ${editable?'':'disabled'}></div><div class="field"><label>Tema</label><input name="topic" value="${esc(q.topic)}" required ${editable?'':'disabled'}></div><div class="field"><label>Página</label><input type="number" name="page" min="1" value="${q.page??''}" ${editable?'':'disabled'}></div><div class="field"><label>Número original</label><input type="number" name="number" min="1" value="${q.original_number??''}" ${editable?'':'disabled'}></div></div><div class="field"><label>Enunciado</label><textarea name="statement" required ${editable?'':'disabled'}>${esc(q.statement)}</textarea></div>${espacioImagenPrivada(q.statement_image_path,'Imagen del enunciado')}${figuraGeometriaSemana11(q)}${admin()?`<div class="field"><label>Imagen del enunciado (opcional)</label><input type="file" id="reviewStatementImage" accept="image/png,image/jpeg,image/webp"><p class="muted small">PNG, JPG o WEBP, hasta 5 MB. La imagen se mostrará debajo del enunciado a los estudiantes.</p><div id="reviewStatementPreview"></div><button type="button" id="reviewUploadStatement">Guardar imagen del enunciado</button> <button type="button" class="secondary" id="reviewRemoveStatement" ${q.statement_image_path?'':'disabled'}>Quitar imagen</button><p id="reviewStatementStatus" class="muted small" role="status"></p></div>`:''}${letters.split('').map((letter,i)=>`<div class="field"><label>Alternativa ${letter}</label><input name="option${letter}" value="${esc(q.options[i]||'')}" required ${editable?'':'disabled'}></div>`).join('')}<div class="field"><label>Clave propuesta</label><select name="correct" ${editable?'':'disabled'}><option value="" ${q.correct_index==null?'selected':''}>— Clave pendiente —</option>${letters.split('').map((letter,i)=>`<option value="${i}" ${q.correct_index===i?'selected':''}>${letter}</option>`).join('')}</select></div><div class="field"><label>Explicación</label><textarea name="explanation" ${editable?'':'disabled'}>${esc(q.explanation||'')}</textarea></div>${espacioImagenPrivada(q.solution_image_path,'Imagen de la solución')}${admin()?`<div class="field"><label>Agregar o reemplazar imagen de la solución</label><input id="reviewSolutionImage" type="file" accept="image/png,image/jpeg,image/webp"><p class="muted small">PNG, JPG o WEBP, hasta 5 MB. Puedes guardar esta imagen sin modificar el texto, las alternativas ni la clave.</p><button type="button" id="reviewUploadSolution">Guardar imagen de solución</button><p id="reviewImageStatus" class="muted" role="status"></p></div>`:''}${editable&&(!q.exam_id||admin())?'<button type="submit" id="reviewSave">'+(q.status==='published'?'Guardar cambios de pregunta publicada':'Guardar correcciones y clave')+'</button>':q.exam_id?'<p class="muted small">La edición de exámenes está reservada al administrador.</p>':''}</form><div class="actions" style="margin-top:12px">${q.status==='draft'?'<button id="reviewSubmit" class="secondary">Enviar a revisión</button>':''}${admin()&&q.status==='review'?'<button id="reviewPublish">Publicar pregunta</button>':''}<button id="reviewClose" class="secondary">Cerrar detalle</button></div><p id="reviewDetailStatus" class="muted" role="status"></p>${q.status==='published'?'<p class="muted small">'+(admin()?'Solo el administrador puede editar esta pregunta. Las calificaciones anteriores no se recalcularán. Cada cambio quedará registrado.':'Esta pregunta publicada solo puede ser editada por el administrador.')+'</p>':''}</div>`;
}
function bindReview(){
 document.querySelectorAll('[data-relation-review]').forEach(b=>b.onclick=async()=>{const msg=$('reviewMessage');msg.textContent='Cargando relaciones...';const {data,error}=await db.rpc('cachimbolab_revisar_relacion',{p_id:b.dataset.relationReview});if(error){msg.textContent=error.message;return}relationReview=data;reviewSelected=null;$('reviewDetail').innerHTML=relationReviewDetail(data);msg.textContent='';bindRelationReview();$('reviewDetail').scrollIntoView({behavior:'smooth',block:'start'});});
 if(relationReview)bindRelationReview();
 $('reviewModality').onchange=()=>{selectedModality=$('reviewModality').value;reviewFilter={subject:'',week:'',topic:'',status:''};reviewSelected=null;relationReview=null;render()};
 for(const [id,key] of [['reviewSubject','subject'],['reviewWeek','week'],['reviewTopic','topic'],['reviewStatus','status']]){const el=$(id);if(el)el.onchange=()=>{reviewFilter[key]=el.value;if(key==='subject'||key==='week')reviewFilter.topic='';reviewSelected=null;relationReview=null;render()};}
 document.querySelectorAll('[data-review-id]').forEach(btn=>btn.onclick=async()=>{
   const message=$('reviewMessage');message.textContent='Cargando pregunta y clave...';
   const {data,error}=await db.rpc('get_question_for_review',{p_question_id:btn.dataset.reviewId});
   // Si todavía no existe answer_keys, la RPC antigua puede rechazar la lectura.
   // Docentes autorizados pueden abrir el enunciado ya cargado y completar la clave.
   // Nunca se inventan respuestas: correct_index permanece null.
   const local=questions.find(q=>q.id===btn.dataset.reviewId);
   if(!data&&!local){message.textContent='No se encontró la pregunta en el banco.';return}
   if(error&&local&&!/sin clave|no encontrada|not found|answer.?key/i.test(error.message||'')){
     message.textContent='No se pudo consultar la clave: '+error.message+'. Se muestra el enunciado para revisión; comprueba los permisos antes de guardar.';
   }
   const detalle=data||{...local,correct_index:null,explanation:''};
   reviewSelected={...local,...detalle,exam_id:local?.exam_id??detalle.exam_id,statement_image_path:local?.statement_image_path??detalle.statement_image_path,solution_image_path:local?.solution_image_path??detalle.solution_image_path};
   liberarImagenesPrivadas($('reviewDetail'));
   $('reviewDetail').innerHTML=reviewDetail(reviewSelected);
   cargarImagenesPrivadas($('reviewDetail'));
   if(!error)message.textContent='';
   else if(/sin clave|no encontrada|not found|answer.?key/i.test(error.message||''))message.textContent='Pregunta sin clave registrada: selecciona la alternativa correcta y guarda tu explicación.';
   bindReviewDetail();
   $('reviewDetail').scrollIntoView({behavior:'smooth',block:'start'});
 });
 if(reviewSelected)bindReviewDetail();
}
function relationReviewDetail(q){
 const left=q.columna_izquierda||[],right=q.columna_derecha||[],key=q.clave||[];
 return `<div class="card"><h2>${Number(q.numero_original)>0?'Pregunta '+Number(q.numero_original)+' · ':''}${esc(q.titulo)}</h2><p>Razonamiento Verbal · Semana ${Number(q.semana)} · ${esc(q.estado)}</p><p>${esc(q.enunciado)}</p><div class="relation-head"><strong>COLUMNA A</strong><strong>COLUMNA B (clave)</strong></div><div class="relation-rows">${right.map((r,i)=>`<div class="relation-row"><span>${i+1}. ${esc(left[i]||'')}</span><span>(${Number(key[i])||'—'}) ${esc(r)}</span></div>`).join('')}</div><div class="actions">${q.estado==='borrador'?'<button id="relationToReview" class="secondary">Enviar a revisión</button>':''}${admin()&&q.estado==='revision'?'<button id="relationPublish">Publicar pregunta</button>':''}${admin()&&q.estado==='publicado'?'<button id="relationUnpublish" class="secondary">Volver a borrador</button>':''}<button id="relationClose" class="secondary">Cerrar</button></div><p id="relationReviewStatus" role="status"></p></div>`;
}
function bindRelationReview(){
 $('relationClose')?.addEventListener('click',()=>{relationReview=null;$('reviewDetail').innerHTML=''});
 const change=async(estado)=>{
  if(!confirm(`¿Cambiar esta pregunta a ${estado}?`))return;
  const status=$('relationReviewStatus');status.textContent='Guardando...';
  const {data,error}=await db.rpc('cachimbolab_estado_relacion',{p_id:relationReview.id,p_estado:estado});
  if(error){status.textContent=error.message;return;}
  relationReview=null;relationLoaded=false;await loadRelations();
 };
 $('relationToReview')?.addEventListener('click',()=>change('revision'));
 $('relationPublish')?.addEventListener('click',()=>change('publicado'));
 $('relationUnpublish')?.addEventListener('click',()=>change('borrador'));
}
function bindReviewDetail(){
 const q=reviewSelected;if(!q)return;
 $('reviewClose').onclick=()=>{reviewSelected=null;$('reviewDetail').innerHTML=''};
 const form=$('reviewForm');
 const statementInput=$('reviewStatementImage');
 const statementPreview=$('reviewStatementPreview');
 let statementPreviewURL=null;
 if(statementInput){
   statementInput.addEventListener('change',()=>{
     if(statementPreviewURL){URL.revokeObjectURL(statementPreviewURL);statementPreviewURL=null;}
     statementPreview.innerHTML='';
     const file=statementInput.files?.[0];
     if(!file)return;
     if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024){
       $('reviewStatementStatus').textContent='Selecciona una imagen PNG, JPG o WEBP de hasta 5 MB.';
       statementInput.value='';return;
     }
     statementPreviewURL=URL.createObjectURL(file);
     const preview=document.createElement('img');
     preview.alt='Vista previa de la imagen del enunciado';
     preview.style.cssText='max-width:100%;max-height:340px;object-fit:contain;border:1px solid #d1d5db;border-radius:8px;margin:8px 0';
     preview.src=statementPreviewURL;statementPreview.appendChild(preview);
     $('reviewStatementStatus').textContent='Vista previa. Pulsa Guardar imagen para asociarla a la pregunta.';
   });
 }
 const statementButton=$('reviewUploadStatement');
 if(statementButton&&admin())statementButton.onclick=async()=>{
   const file=statementInput?.files?.[0],status=$('reviewStatementStatus');
   if(!file){status.textContent='Primero selecciona una imagen.';return;}
   statementButton.disabled=true;let path=null;
   try{
     status.textContent='Subiendo imagen del enunciado...';
     path=await subirImagenPregunta(file,'enunciados');
     const {error}=await db.rpc('admin_set_question_statement_image',{p_question_id:q.id,p_statement_image_path:path});
     if(error)throw error;
     q.statement_image_path=path;
     const saved=questions.find(item=>item.id===q.id);
     if(saved)saved.statement_image_path=path;
     const previous=form.querySelector('[data-private-image^="enunciados/"]');
     if(previous){liberarImagenesPrivadas(previous);previous.remove();}
     statementInput.parentElement.insertAdjacentHTML('afterbegin',espacioImagenPrivada(path,'Imagen del enunciado'));
     cargarImagenesPrivadas(form);
     if(statementPreviewURL){URL.revokeObjectURL(statementPreviewURL);statementPreviewURL=null;}
     statementPreview.innerHTML='';statementInput.value='';
     $('reviewRemoveStatement').disabled=false;
     status.textContent='Imagen del enunciado guardada. No se modificaron el texto, las alternativas ni la clave.';
   }catch(err){
     status.textContent='Error al guardar imagen: '+(err?.message||'Error desconocido');
     if(path)console.warn('Imagen sin asociar:',path);
   }finally{statementButton.disabled=false;}
 };
 const removeStatement=$('reviewRemoveStatement');
 if(removeStatement&&admin())removeStatement.onclick=async()=>{
   if(!q.statement_image_path)return;
   if(!confirm('¿Quitar la imagen del enunciado de esta pregunta? El archivo existente no se borrará del almacenamiento.'))return;
   removeStatement.disabled=true;const status=$('reviewStatementStatus');
   const {error}=await db.rpc('admin_set_question_statement_image',{p_question_id:q.id,p_statement_image_path:null});
   if(error){status.textContent='Error: '+error.message;removeStatement.disabled=false;return;}
   q.statement_image_path=null;
   const saved=questions.find(item=>item.id===q.id);
   if(saved)saved.statement_image_path=null;
   form.querySelectorAll('[data-private-image^="enunciados/"]').forEach(node=>{liberarImagenesPrivadas(node);node.remove();});
   status.textContent='Imagen desvinculada. La pregunta y sus respuestas permanecen intactas.';
 };
 const imageButton=$('reviewUploadSolution');
 if(imageButton&&admin())imageButton.onclick=async()=>{
   const input=$('reviewSolutionImage');
   const status=$('reviewImageStatus');
   const archivo=input?.files?.[0];
   if(!archivo||archivo.size===0){status.textContent='Selecciona una imagen antes de guardar.';return;}
   imageButton.disabled=true;
   let ruta=null;
   try{
     status.textContent='Subiendo imagen de la solución...';
     ruta=await subirImagenPregunta(archivo,'soluciones');
     const {error}=await db.rpc('admin_set_question_solution_image',{
       p_question_id:q.id,
       p_solution_image_path:ruta
     });
     if(error)throw error;
     // Solo actualizamos la imagen: no se modifican la clave ni los demás campos.
     q.solution_image_path=ruta;
     const enLista=questions.find(item=>item.id===q.id);
     if(enLista)enLista.solution_image_path=ruta;
     const previo=form.querySelector('[data-private-image^="soluciones/"]');
     if(previo){liberarImagenesPrivadas(previo);previo.remove();}
     input.insertAdjacentHTML('beforebegin',espacioImagenPrivada(ruta,'Imagen de la solución'));
     cargarImagenesPrivadas(form);
     input.value='';
     status.textContent='Imagen de solución guardada. La pregunta y su clave permanecen intactas.';
   }catch(err){
     status.textContent='No se pudo guardar la imagen: '+(err?.message||'Error desconocido')+'. No se cambió la pregunta.';
     // No borramos automáticamente: Storage puede carecer de permiso DELETE.
     if(ruta)console.warn('Imagen sin asociar en Storage:',ruta);
   }finally{imageButton.disabled=false;}
 };
 if((!q.exam_id||admin())&&(q.status!=='published'||admin()))form.onsubmit=async e=>{
   e.preventDefault();const b=$('reviewSave'),status=$('reviewDetailStatus');b.disabled=true;status.textContent='Guardando...';
   const v=Object.fromEntries(new FormData(form).entries());
    const published=q.status==='published';
    const keyChanged=published&&v.correct!==''&&Number(v.correct)!==q.correct_index;
    if(published){
      const warning=keyChanged?'ATENCIÓN: cambiarás la respuesta correcta. Las calificaciones anteriores se conservarán sin recalcular, pero la revisión posterior mostrará la nueva clave. ¿Confirmas?':'¿Guardar los cambios de esta pregunta publicada? Las calificaciones anteriores se conservarán y el cambio quedará registrado.';
      if(!confirm(warning)){b.disabled=false;status.textContent='Edición cancelada.';return}
    }
    // Un administrador puede solicitar la edición de una pregunta de examen publicada.
    // La autorización final se verifica en la función RPC de Supabase.
    if(!q.exam_id&&v.correct===''){status.textContent='Selecciona una clave antes de guardar esta separata.';b.disabled=false;return;}
    const args={p_question_id:q.id,p_cycle:v.cycle,p_week:v.week?Number(v.week):null,p_subject:v.subject,p_topic:v.topic,p_page:v.page?Number(v.page):null,p_number:v.number?Number(v.number):null,p_statement:v.statement,p_options:'ABCDE'.slice(0,Array.isArray(q.options)&&q.options.length===4?4:5).split('').map(c=>v['option'+c]),p_source:q.source||'',p_correct:v.correct===''?null:Number(v.correct),p_explanation:v.explanation||''};
    if(published&&!q.exam_id)args.p_confirm_key_change=keyChanged;
    // Para exámenes, p_week debe permanecer NULL y la vinculación exam_id se conserva.
    if(q.exam_id)args.p_week=null;
   const {error}=await db.rpc(q.exam_id?'admin_update_exam_question':published?'admin_update_published_question':'update_question_for_review',args);
   if(error){
     const duplicate=error.code==='23505'||String(error.message||'').includes('questions_unique_weekly_statement');
     if(duplicate){
       status.textContent='No se guardaron las correcciones: ya existe otra pregunta con el mismo enunciado en este ciclo y semana. Revisa el texto y la semana, o abre la pregunta existente para editarla. La imagen de solución que guardaste permanece intacta.';
     }else{
       status.textContent='Error: '+error.message+(q.exam_id?' Verifica que hayas ejecutado el SQL adjunto en Supabase.':'');
     }
     b.disabled=false;return;
   }
   // Mantener la revisión abierta y los filtros intactos después de guardar.
   // refresh() reiniciaba el banco y dejaba momentáneamente la lista vacía.
   const cambios={cycle:args.p_cycle,week:args.p_week,subject:args.p_subject,topic:args.p_topic,page:args.p_page,original_number:args.p_number,statement:args.p_statement,options:args.p_options,source:args.p_source,correct_index:args.p_correct,explanation:args.p_explanation};
   Object.assign(q,cambios);
   const indice=questions.findIndex(item=>item.id===q.id);
   if(indice>=0)Object.assign(questions[indice],cambios);
   reviewSelected=q;
   status.textContent='✓ Cambios guardados. Puedes continuar con esta pregunta o seleccionar la siguiente sin actualizar la página.';
   b.disabled=false;
   const m=$('reviewMessage');if(m)m.textContent='Pregunta guardada correctamente. La lista y los filtros se mantienen disponibles.';
 };
 if($('reviewSubmit'))$('reviewSubmit').onclick=async()=>{
   if(q.exam_id&&q.correct_index==null){$('reviewDetailStatus').textContent='Primero registra y guarda la clave correcta antes de enviarla a revisión.';return;}
   if(!confirm('¿Enviar esta pregunta a revisión? Guarda antes cualquier corrección pendiente.'))return;
   const b=$('reviewSubmit');b.disabled=true;const {error}=await db.rpc('submit_question_for_review',{p_question_id:q.id});
   if(error){$('reviewDetailStatus').textContent='Error: '+error.message;b.disabled=false;return}
   q.status='review';
   const row=questions.find(item=>item.id===q.id);if(row)row.status='review';
   reviewSelected=null;
   render();
   const message=$('reviewMessage');if(message)message.textContent='✓ Pregunta enviada a revisión. Puedes continuar con la siguiente sin recargar la página.';
 };
 if($('reviewPublish'))$('reviewPublish').onclick=async()=>{
   if(!confirm('¿Confirmas que revisaste la clave, alternativas y explicación y deseas publicar esta pregunta?'))return;
   const b=$('reviewPublish');b.disabled=true;const {error}=await db.rpc('publish_question',{p_question_id:q.id});
   if(error){$('reviewDetailStatus').textContent='Error: '+error.message;b.disabled=false;return}
   q.status='published';
   const row=questions.find(item=>item.id===q.id);if(row)row.status='published';
   reviewSelected=null;
   render();
   const message=$('reviewMessage');if(message)message.textContent='✓ Pregunta publicada. Puedes continuar con la siguiente sin recargar la página.';
 };
}

function bind(){

 if($('selectCPU')) $('selectCPU').onclick=()=>{if(!hasService('CPU-UNSM'))return;selectedModality='CPU-UNSM';page='cpu-panel';quiz=null;practice=null;render();};
if($('selectBeca')) $('selectBeca').onclick=()=>{if(!hasService('BECA18'))return;selectedModality='BECA18';page='practice';quiz=null;practice=null;render();};
  if(user&&page==='access'&&$('reloadAccess'))$('reloadAccess').onclick=refresh;if(user&&page==='students')bindStudents();if(user&&page==='activity'&&$('loadActivity'))$('loadActivity').onclick=loadActivity;if(!user){
 $('authSwitch').onclick=()=>{authMode=authMode==='login'?'signup':'login';render()};
 if($('forgotPassword'))$('forgotPassword').onclick=()=>{
   const oldEmail=$('authEmail')?.value?.trim()||'';
   const form=$('authForm');
   form.innerHTML='<p class="muted">Recibirás un enlace en tu correo para crear una nueva contraseña.</p><div class="field"><label for="recoverEmail">Correo electrónico</label><input id="recoverEmail" type="email" autocomplete="email" required></div><div class="actions"><button type="submit" id="recoverSubmit">Enviar enlace de recuperación</button><button type="button" class="secondary" id="recoverBack">Volver</button></div>';
   $('recoverEmail').value=oldEmail;$('recoverBack').onclick=()=>{authMode='login';render();};
   form.onsubmit=async e=>{
     e.preventDefault();if(!form.reportValidity())return;
     const email=$('recoverEmail').value.trim(),status=$('authStatus'),button=$('recoverSubmit');
     button.disabled=true;status.textContent='Solicitando enlace...';
     try{
       const {error}=await db.auth.resetPasswordForEmail(email,{redirectTo:passwordRecoveryRedirect});
       if(error)throw error;
       status.textContent='Si la cuenta está registrada y el correo está disponible, recibirás el enlace. Revisa también Spam.';
     }catch(err){
       const message=String(err?.message||'');
       status.textContent=/rate limit|too many|429|exceeded/i.test(message)?'Supabase alcanzó su límite temporal de correos. Inténtalo más tarde; evita solicitarlo repetidamente.':'No se pudo enviar el enlace: '+message;
       button.disabled=false;
     }
   };
 };
 $('authForm').onsubmit=async e=>{
  e.preventDefault();
  const form=e.currentTarget, fields=form.elements, status=$('authStatus'), submit=$('authSubmit');
  if(!form.reportValidity())return;
  const email=fields.namedItem('email').value.trim();
  const password=fields.namedItem('password').value;
  let name='';
  if(authMode==='signup'){
   name=fields.namedItem('fullName').value.trim().replace(/\s+/g,' ');
   const confirmation=fields.namedItem('confirmPassword').value;
   if(name.length<3||name.length>120){status.textContent='Escribe tu nombre completo y apellidos (entre 3 y 120 caracteres).';return}
   if(password!==confirmation){status.textContent='Las contraseñas no coinciden. Revísalas e inténtalo de nuevo.';return}
  }
  submit.disabled=true;
  status.textContent=authMode==='signup'?'Registrando cuenta...':'Iniciando sesión...';
  try{
   if(authMode==='signup'){
    const {error}=await db.auth.signUp({
  email,
  password,
  options:{
    data:{name},
    emailRedirectTo:'https://banco-unsm.github.io/BANCO-CPU-UNSM/'
  }
});
    status.textContent=error?'No se pudo registrar: '+error.message:'Solicitud de registro enviada. Revisa tu correo si necesitas confirmarlo. El administrador deberá autorizar tu acceso.';
   }else{
    const {error}=await db.auth.signInWithPassword({email,password});
    status.textContent=error?mensajeErrorIngreso(error):'Sesión iniciada.';
   }
  }catch(err){status.textContent='Error de conexión: '+(err?.message||'Inténtalo nuevamente.')}finally{submit.disabled=false}
 };
 return;
}
if(page==='bank'&&admin()){
  for(const id of ['subjectFilter','weekFilter','searchFilter'])
    $(id).addEventListener(
      id==='searchFilter'?'input':'change',
      bankList
    );
  bankList();
}

if(page==='exams') bindExams();
if(page==='practice') bindPractice();
if(page==='bulk') bindBulk();
if(page==='review') bindReview();

if(page==='quiz'){
  bindQuizTimer();
  if($('startThirdExam')) $('startThirdExam').onclick=()=>{
    let items;
    try{items=makeThirdExamItems();}catch(error){alert(error.message);return;}
    selectedModality='CPU-UNSM';
    const now=Date.now();
    quiz={items,answers:Array(100).fill(null),elapsed:Array(100).fill(0),lastTick:now,deadlineAt:now+THIRD_EXAM_DURATION,i:0};
    saveThirdExamHistory(items.map(q=>q.id));
    saveTimedExam();
    render();
  };
  if($('startQuiz')) $('startQuiz').onclick=()=>{
const subject = $('quizSubject').value;
const week = $('quizWeek').value;

const pool = questions.filter(q =>
q.modality === selectedModality &&
  !q.exam_id &&
  q.status === 'published' &&
  (!subject || q.subject === subject) &&
  (!week || Number(q.week) === Number(week))
);
    if(!pool.length) return alert('No hay preguntas publicadas.');
    const count=Math.min(
      pool.length,
      Math.max(1,Number($('quizCount').value)||10)
    );
    quiz={
      items:pool.sort(()=>Math.random()-.5).slice(0,count),
      answers:Array(count).fill(null),
      elapsed:Array(count).fill(0),
      lastTick:Date.now(),
      i:0
    };
    render();
  };

  if($('prevQuiz')) $('prevQuiz').onclick=()=>{const choice=document.querySelector('input[name=choice]:checked');quiz.answers[quiz.i]=choice?Number(choice.value):null;tickQuizTime();quiz.i=Math.max(0,quiz.i-1);quiz.lastTick=Date.now();render();};
  if($('deliverQuiz')) $('deliverQuiz').onclick=()=>{if(confirm('¿Entregar tus respuestas?'))submitQuizTimed();};
  document.querySelectorAll('input[name=choice]').forEach(input=>input.onchange=()=>{if(!quiz?.deadlineAt)return;quiz.answers[quiz.i]=Number(input.value);saveTimedExam();});
  if($('nextQuiz')) $('nextQuiz').onclick=async()=>{
    const sel=document.querySelector('input[name=choice]:checked');
    quiz.answers[quiz.i]=sel?Number(sel.value):null;

    tickQuizTime();
    if(quiz.deadlineAt&&quizRemaining()===0){await submitQuizTimed();return;}
    if(quiz.i<quiz.items.length-1){
      quiz.i++;
      quiz.lastTick=Date.now();
      render();
      return;
    }

    if(quiz.deadlineAt){await submitQuizTimed();return;}
    $('nextQuiz').disabled=true;

    const {data,error}=await db.rpc('grade_attempt',{
      p_answers:quiz.items.map((q,i)=>({
        id:q.id,
        selected:quiz.answers[i]
      }))
    });

    if(error){
      $('quizError').textContent=error.message;
      $('nextQuiz').disabled=false;
      return;
    }

    quiz.result=data;
    clearInterval(quizTimerHandle);
    await saveWeeklyResult();
    await refresh();
  };

  if($('retrySaveWeekly')) $('retrySaveWeekly').onclick=async()=>{await saveWeeklyResult();render();};
  if($('restartQuiz')) $('restartQuiz').onclick=()=>{
    const weekly=Boolean(quiz?.challengeWeek);quiz=null;page=weekly?'weekly':'quiz';render();
  };
}

if(page==='manage'&&teacher()){
  const formularioPregunta=$('questionForm');
  const campoEnunciado=formularioPregunta.elements.namedItem('statement');
  const estadoDuplicado=$('duplicateStatus');
  let consultaDuplicado=0;
  async function comprobarEnunciado(){
    const version=++consultaDuplicado;
    const texto=campoEnunciado.value.trim();
    estadoDuplicado.textContent='';
    if(!texto)return null;
    estadoDuplicado.textContent='Comprobando si esta pregunta ya existe...';
    try{
      const existente=await buscarPreguntaDuplicada(texto);
      if(version!==consultaDuplicado||texto!==campoEnunciado.value.trim())return null;
      estadoDuplicado.textContent=existente?mensajeDuplicado(existente):'No se encontró una pregunta con el mismo enunciado.';
      estadoDuplicado.style.color=existente?'#b45309':'';
      return existente;
    }catch(error){
      if(version===consultaDuplicado)estadoDuplicado.textContent=error.message;
      return null;
    }
  }
  campoEnunciado.addEventListener('blur',comprobarEnunciado);
  campoEnunciado.addEventListener('input',()=>{consultaDuplicado++;estadoDuplicado.textContent='';});
  formularioPregunta.onsubmit=async e=>{
    e.preventDefault();

    const f=e.target;
    const values=Object.fromEntries(new FormData(f).entries());
    const boton=f.querySelector('button[type="submit"]');
    const status=$('saveStatus');

    boton.disabled=true;
    const rutasSubidas=[];

    try{
      if(status) status.textContent='Verificando duplicados antes de guardar...';
      const existente=await buscarPreguntaDuplicada(values.statement);
      if(existente){
        if(estadoDuplicado){estadoDuplicado.textContent=mensajeDuplicado(existente);estadoDuplicado.style.color='#b45309';}
        throw new Error('Esta pregunta ya existe en el banco. No se guardó nuevamente.');
      }
      if(status) status.textContent='Subiendo imágenes y guardando pregunta...';

      const statementImagePath=await subirImagenPregunta(
        values.statementImage,
        'enunciados'
      );
      if(statementImagePath) rutasSubidas.push(statementImagePath);

      const solutionImagePath=await subirImagenPregunta(
        values.solutionImage,
        'soluciones'
      );
      if(solutionImagePath) rutasSubidas.push(solutionImagePath);

      
const {error}=await db.rpc('save_question_by_modality',{
  p_modality:values.modality,
  p_cycle:values.cycle,
        p_week:Number(values.week),
        p_subject:values.subject,
        p_topic:values.topic,
        p_page:values.page?Number(values.page):null,
        p_number:values.number?Number(values.number):null,
        p_statement:values.statement,
        p_options:'ABCDE'.slice(0,values.modality==='BECA18'?4:5).split('').map(x=>values['option'+x]),
        p_source:'',
        p_correct:Number(values.correct),
        p_explanation:values.explanation||'',
        p_statement_image_path:statementImagePath,
        p_solution_image_path:solutionImagePath
      });

      if(error) throw error;

      f.reset();
      try { await refresh(); }
      catch(refreshError){ console.warn('Pregunta guardada, pero no se pudo actualizar la pantalla:',refreshError); }
      const mensaje=$('saveStatus');
      if(mensaje) mensaje.textContent='Pregunta guardada correctamente como borrador. Pendiente de revisión.';

    }catch(error){
      // No se intenta eliminar sin una política DELETE autorizada.
      // Un archivo subido antes del error podría requerir limpieza administrativa.
      if(rutasSubidas.length) console.warn('Posibles imágenes sin asociar:',rutasSubidas);

      const mensaje=$('saveStatus');
      if(mensaje) mensaje.textContent=errorDuplicado(error)?'Esta pregunta ya existe en el banco. No se guardó nuevamente.':'Error: '+error.message;

    }finally{
      if(boton.isConnected) boton.disabled=false;
    }
  };
}
}
// Delegación para las vistas y detalles insertados dinámicamente.
document.addEventListener('click',eliminarEsquemaApoyo);
init();

let practiceDetailRequest=0;
async function openStudentPracticeDetail(id){
 if(!admin())return;
 const student=activityRows.find(x=>x.student_id===id);if(!student)return;
 document.getElementById('studentPracticeDialog')?.remove();
 const d=document.createElement('dialog');d.id='studentPracticeDialog';d.style.cssText='width:min(94vw,1000px);max-height:88vh;overflow:auto;border:1px solid #ccc;border-radius:14px;padding:16px;background:white;color:#172334';
 d.innerHTML='<button type="button" id="spdClose" style="float:right">Cerrar</button><h2>Seguimiento académico</h2><p>'+esc(student.student_name||'Alumno')+'</p><div style="display:flex;flex-wrap:wrap;gap:8px"><label>Ciclo <select id="spdCycle"><option value="">Todos</option></select></label><label>Curso <select id="spdSubject"><option value="">Todos</option></select></label><label>Semana <input id="spdWeek" type="number" min="1" max="52" style="width:80px"></label><label>Desde <input id="spdFrom" type="date"></label><label>Hasta <input id="spdTo" type="date"></label><button id="spdFilter">Consultar</button></div><div id="spdBody" role="status"></div>';
 document.body.append(d);d.showModal();d.querySelector('#spdClose').onclick=()=>d.close();d.addEventListener('close',()=>{practiceDetailRequest++;d.remove()});
 const el=x=>d.querySelector('#spd'+x);let offset=0;
 const pct=(c,n)=>n?Math.round(100*c/n)+'%':'Sin datos';
 const date=v=>v?new Date(v).toLocaleString('es-PE',{timeZone:'America/Lima'}):'—';
 const load=async()=>{
 const request=++practiceDetailRequest;el('Body').textContent='Consultando prácticas…';
 const {data,error}=await db.rpc('admin_student_practice_detail',{p_student_id:id,p_cycle:el('Cycle').value||null,p_subject:el('Subject').value||null,p_week:Number(el('Week').value)||null,p_from:el('From').value||null,p_to:el('To').value||null,p_offset:offset});
 if(request!==practiceDetailRequest||!d.isConnected)return;
 if(error){el('Body').textContent=error.message;return}
 for(const [key,values] of [['Cycle',data.cycles],['Subject',data.subjects]]){const select=el(key),old=select.value;select.replaceChildren(new Option('Todos',''),...(values||[]).filter(Boolean).sort().map(v=>new Option(v,v)));select.value=old}
 const t=data.summary||{},groups=data.groups||[],recent=data.recent||[];
 const cell=v=>'<td style="padding:8px;border-bottom:1px solid #ddd">'+esc(String(v??'—'))+'</td>';
 const table=(headers,rows)=>'<div style="overflow:auto"><table style="width:100%;text-align:left;border-collapse:collapse"><thead><tr>'+headers.map(h=>'<th style="padding:8px">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell).join('')+'</tr>').join('')+'</tbody></table></div>';
 el('Body').innerHTML='<h3>Resumen de prácticas</h3><p>Respuestas: '+Number(t.attempts||0)+' · Preguntas únicas: '+Number(t.unique_questions||0)+' · Repeticiones: '+(Number(t.attempts||0)-Number(t.unique_questions||0))+' · Aciertos: '+pct(t.correct,t.attempts)+'</p><p>Última práctica: '+esc(date(t.last_practice))+'</p><h3>Rendimiento por curso, semana y tema</h3>'+table(['Ciclo','Curso','Semana','Tema','Respuestas','Únicas','Aciertos','Errores','Rendimiento','Refuerzo'],groups.map(g=>[g.cycle,g.subject,g.week,g.topic,g.attempts,g.unique_questions,g.correct,g.incorrect,pct(g.correct,g.attempts),g.correct/g.attempts<.6?'Prioritario':g.correct/g.attempts<.8?'En proceso':'Satisfactorio']))+'<button id="spdExport">Exportar CSV</button><h3>Historial de respuestas</h3><p>La clave mostrada es la actual; el resultado corresponde al intento registrado.</p>'+table(['Fecha','Curso','Semana','Pregunta','Marcó','Clave actual','Resultado'],recent.map(r=>[date(r.answered_at),r.subject,r.week,(r.original_number??'')+' · '+r.statement,r.selected_index==null?'—':String.fromCharCode(65+r.selected_index)+' · '+(r.options?.[r.selected_index]||''),r.correct_index==null?'—':String.fromCharCode(65+r.correct_index),r.is_correct===true?'Correcta':r.is_correct===false?'Incorrecta':'Sin evaluar']))+'<p>'+ (recent.length?offset+1:0)+'–'+(offset+recent.length)+' de '+Number(t.attempts||0)+'</p><button id="spdPrev" '+(offset===0?'disabled':'')+'>Anterior</button> <button id="spdNext" '+(offset+recent.length>=Number(t.attempts||0)?'disabled':'')+'>Siguiente</button>';
 el('Prev').onclick=()=>{offset=Math.max(0,offset-100);load()};el('Next').onclick=()=>{offset+=100;load()};
 el('Export').onclick=()=>{const safe=v=>'"'+String(v??'').replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"';const csv=[['Ciclo','Curso','Semana','Tema','Respuestas','Únicas','Aciertos','Errores'],...groups.map(g=>[g.cycle,g.subject,g.week,g.topic,g.attempts,g.unique_questions,g.correct,g.incorrect])].map(r=>r.map(safe).join(';')).join('\n');const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='seguimiento-academico.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 };
 el('Filter').onclick=()=>{offset=0;load()};await load();
}
window.openStudentPracticeDetail=openStudentPracticeDetail;

function acceleratedOwner(){return admin()&&String(user?.email||'').toLowerCase()==='dianaballena20@gmail.com'}
function acceleratedPage(){return acceleratedOwner()?'<div class="card"><h2>🔒 Ciclo Acelerado 2027</h2><p>Preparación privada · Enero y febrero · 8 semanas. No publicado para estudiantes.</p><div id="acceleratedPlan">Cargando planificación…</div></div>':notice('Acceso restringido',true)}
async function loadAcceleratedPlan(){
 if(!acceleratedOwner())return;
 const root=$('acceleratedPlan');if(!root)return;
 const {data,error}=await db.from('accelerated_2027_plan').select('id,subject,week,kind,delivery,topics,notes').order('subject').order('week');
 if(!root.isConnected)return;
 if(error){root.textContent=error.message;return}
 const rows=data||[],subjects=[...new Set(rows.map(r=>r.subject))];
 root.innerHTML='<p>'+subjects.length+' cursos · 8 semanas · 2 repasos oficiales</p><div id="accWeeks"></div><div id="accCourses" hidden></div><div id="accEditor" hidden></div>';
 const subject={value:''},week={value:'1'},editor=$('accEditor'),weeks=$('accWeeks'),courses=$('accCourses');
 const book='<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7C9 4 5 4 2 5v15c4-1 7 0 10 2 3-2 6-3 10-2V5c-3-1-7-1-10 2zM12 7v15"/></svg>';
 const review='<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-5"/></svg>';
 const drawWeeks=()=>{$('accWeeks').innerHTML=[1,5].map((first,i)=>'<h3 style="margin:20px 0 10px">'+(i?'Segundo':'Primer')+' bloque académico</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:10px">'+Array.from({length:4},(_,j)=>{const n=first+j,r=n===4||n===8,active=Number(week.value)===n;return '<button type="button" data-acc-week="'+n+'" aria-pressed="'+active+'" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:118px;padding:12px 6px;border:2px solid '+(active?'#0f766e':r?'#e5c18a':'#d6e4e2')+';border-radius:14px;background:'+(active?'#d9f3ef':r?'#fff8e9':'#f5faf9')+';color:'+(r?'#92520c':'#0f766e')+'">'+(r?review:book)+'<strong>Semana '+n+'</strong><small>'+(r?'Repaso oficial':'Desarrollo')+'</small></button>'}).join('')+'</div>').join('');$('accWeeks').querySelectorAll('[data-acc-week]').forEach(b=>b.onclick=()=>{week.value=b.dataset.accWeek;drawCourses()})};

 const backWeeks=()=>{weeks.hidden=false;courses.hidden=true;editor.hidden=true;editor.innerHTML='';drawWeeks()};
 const acceleratedCourseIcons={'Razonamiento Matemático':'🧠','Álgebra':'√','Aritmética':'🔢','Trigonometría':'∠','Geometría':'△','Física':'⚡','Química':'⚗','Biología':'🧬','Historia':'📜','Geografía':'🌍','Razonamiento Verbal':'📖','Lenguaje y Literatura':'✒','Psicología':'🧠','Filosofía':'💭','Economía':'📊','Educación Cívica':'⚖','Cultura General':'🌐'};
 const drawCourses=()=>{weeks.hidden=true;courses.hidden=false;editor.hidden=true;editor.innerHTML='';const n=Number(week.value);courses.innerHTML='<button type="button" class="secondary" id="accBackWeeks">← Volver a las semanas</button><h2 style="margin-top:18px">Semana '+n+([4,8].includes(n)?' · Repaso oficial':'')+'</h2><p>Selecciona un curso</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:10px">'+subjects.map((v,i)=>'<button type="button" data-acc-course="'+i+'" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:112px;padding:12px 6px;border:1px solid #c8dedb;border-radius:14px;background:#f5faf9;color:#0f766e;white-space:normal;overflow-wrap:anywhere">'+'<span class="bib-course-icon" aria-hidden="true" style="margin:0;font-size:34px;line-height:1.2">'+esc(acceleratedCourseIcons[v]||'📚')+'</span><strong>'+esc(v)+'</strong></button>').join('')+'</div><div class="card" style="margin-top:18px;text-align:center"><h3>🏆 '+([4,8].includes(n)?(n===4?'Primer':'Segundo')+' simulacro · 100 preguntas':'Reto semanal general · 17 cursos')+'</h3><p>'+([4,8].includes(n)?'Cronometrado · Navegación libre · Duración oficial pendiente':'Preguntas oficiales de esta semana · Cronometrado')+'</p><button id="accAssessment">Ver configuración privada</button></div>';$('accBackWeeks').onclick=backWeeks;$('accAssessment').onclick=()=>{courses.hidden=true;editor.hidden=false;showAssessment(n)};courses.querySelectorAll('[data-acc-course]').forEach(b=>b.onclick=()=>{subject.value=subjects[Number(b.dataset.accCourse)];courses.hidden=true;editor.hidden=false;show();const back=document.createElement('button');back.type='button';back.className='secondary';back.textContent='← Volver a los cursos';back.onclick=drawCourses;editor.prepend(back)})};
 const showAssessment=(n)=>{
 const sim=[4,8].includes(n),key='acc2027-preview-'+user.id+'-'+n;
 let cfg={minutes:'',count:sim?100:51};try{cfg={...cfg,...JSON.parse(localStorage.getItem(key)||'{}')}}catch{}
 editor.innerHTML='<button class="secondary" id="accReturn">← Volver a los cursos</button><h2>'+(sim?(n===4?'Primer':'Segundo')+' simulacro':'Reto semanal general')+'</h2><p>Configuración de prueba privada. No genera calificaciones ni publica evaluaciones.</p><label>Preguntas <input id="accCount" type="number" min="1" max="100" value="'+(sim?100:Number(cfg.count)||51)+'" '+(sim?'readonly':'')+'></label><label>Duración en minutos <input id="accMinutes" type="number" min="1" max="300" placeholder="Pendiente de confirmar" value="'+esc(cfg.minutes)+'"></label><p>Distribución oficial pendiente. Se requiere banco 2027 revisado.</p><button id="accTest">Probar navegación y cronómetro</button><p id="accTestStatus"></p><div id="accTestPanel"></div>';
 $('accReturn').onclick=drawCourses;
 $('accTest').onclick=()=>{
 const minutes=Number($('accMinutes').value),count=sim?100:Number($('accCount').value);
 if(!Number.isInteger(minutes)||minutes<1||minutes>300||!Number.isInteger(count)||count<17||count>100){$('accTestStatus').textContent='Indica una duración de prueba válida y entre 17 y 100 preguntas.';return}
 try{localStorage.setItem(key,JSON.stringify({minutes,count}))}catch{}
 const panel=$('accTestPanel'),deadline=Date.now()+minutes*60000,answers=Array(count).fill(null),flags=new Set();let current=0,finished=false,handle;
 const courseFor=i=>subjects[Math.min(subjects.length-1,Math.floor(i*subjects.length/count))];
 const finish=()=>{finished=true;clearInterval(handle);draw()};
 const draw=()=>{if(!panel.isConnected){clearInterval(handle);return}panel.innerHTML='<h3>Demostración sin preguntas reales</h3><p>Tiempo restante: <strong id="accClock">'+examClock(deadline-Date.now())+'</strong> · Respondidas '+answers.filter(x=>x!==null).length+'/'+count+'</p>'+(finished?'<p>Prueba finalizada. No se guardaron calificaciones.</p>':'<label>Ir al curso <select id="accJump">'+subjects.map((v,i)=>'<option value="'+i+'" '+(v===courseFor(current)?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(38px,1fr));gap:5px;margin:12px 0">'+answers.map((v,i)=>'<button type="button" data-acc-jump="'+i+'" style="padding:7px 2px;background:'+(i===current?'#2563eb':flags.has(i)?'#b45309':v!==null?'#15803d':'#475569')+';color:white">'+(i+1)+'</button>').join('')+'</div><h3>Pregunta '+(current+1)+' · '+esc(courseFor(current))+'</h3><p>Espacio de prueba; no corresponde a una pregunta oficial.</p><div>'+['A','B','C','D','E'].map((v,i)=>'<label class="option"><input type="radio" name="accDemoChoice" value="'+i+'" '+(answers[current]===i?'checked':'')+'>'+v+'</label>').join('')+'</div><button id="accPrev" '+(current===0?'disabled':'')+'>Anterior</button> <button id="accNext" '+(current===count-1?'disabled':'')+'>Siguiente / saltar</button> <button id="accFlag" class="secondary">'+(flags.has(current)?'Quitar marca':'Marcar para revisar')+'</button> <button id="accClear" class="secondary">Borrar respuesta</button> <button id="accFinish" class="secondary">Entregar prueba</button>');
 if(finished)return;
 const go=i=>{current=i;draw()};panel.querySelectorAll('[data-acc-jump]').forEach(b=>b.onclick=()=>go(Number(b.dataset.accJump)));$('accJump').onchange=e=>go(answers.findIndex((_,i)=>courseFor(i)===subjects[Number(e.target.value)]));panel.querySelectorAll('[name=accDemoChoice]').forEach(b=>b.onchange=()=>{answers[current]=Number(b.value);draw()});$('accPrev').onclick=()=>go(current-1);$('accNext').onclick=()=>go(current+1);$('accFlag').onclick=()=>{flags.has(current)?flags.delete(current):flags.add(current);draw()};$('accClear').onclick=()=>{answers[current]=null;draw()};$('accFinish').onclick=()=>{if(confirm('Entregar prueba con '+answers.filter(x=>x===null).length+' preguntas sin responder?'))finish()};
 };
 $('accTest').disabled=true;draw();handle=setInterval(()=>{if(!panel.isConnected){clearInterval(handle);return}const clock=$('accClock');if(clock){clock.textContent=examClock(deadline-Date.now());examAteneaNotice(deadline,Math.max(0,deadline-Date.now()),clock);}if(Date.now()>=deadline){finish();return}},250);
 };
 };
 const show=()=>{const r=rows.find(x=>x.subject===subject.value&&x.week===Number(week.value));if(!r){editor.textContent='Sin planificación';return}
 editor.innerHTML='<h3>'+esc(r.subject)+' · Semana '+r.week+' · '+(r.kind==='repaso'?'Separata oficial de repaso':'Desarrollo de contenidos')+'</h3><label>Modalidad del curso <select id="accDelivery"><option value="pendiente">Por definir</option><option value="presencial">Presencial</option><option value="autonomo">Autónomo</option></select></label><p><label>Temas previstos (uno por línea)<br><textarea id="accTopics" rows="5" style="width:100%"></textarea></label></p><p><label>Observaciones / separata pendiente<br><textarea id="accNotes" rows="3" style="width:100%"></textarea></label></p><button id="accSave">Guardar planificación privada</button><p id="accStatus" role="status"></p>';
 const settings=document.createElement('details');settings.style.cssText='margin:24px 0;color:var(--text,inherit)';settings.innerHTML='<summary style="cursor:pointer;font-weight:700">⚙ Configuración administrativa</summary>';while(editor.firstChild)settings.append(editor.firstChild);editor.append(settings);
 const route=document.createElement('section');route.className='card';route.innerHTML='<h3>Ruta de aprendizaje</h3>'+[['📚','Aprende','Biblioteca permanente: '+(r.topics||'Temas pendientes de confirmar')],['✏️','Práctica interactiva','Actividades vinculadas a la teoría · Pendiente de vinculación'],['📄','Separata oficial CPU','Material oficial 2027 · Pendiente de incorporación'],['🎯','Evalúa tu aprendizaje','Evaluación individual cronometrada · Pendiente de banco'],['🧠','Reforzamiento personalizado','Revisión de errores, teoría y velocidad · Pendiente de integración'],['📊','Mi progreso','Seguimiento por tema y curso · Pendiente de integración']].map(x=>'<div class="listitem"><strong>'+x[0]+' '+esc(x[1])+'</strong><p style="white-space:pre-line">'+esc(x[2])+'</p></div>').join('');editor.prepend(route);
 const library=document.createElement('div');library.className='card';library.innerHTML='<h3>Biblioteca vinculada</h3><p>Buscando coincidencias exactas de los temas previstos…</p>';route.after(library);
 (async()=>{const {data,error}=await db.from('biblioteca_fichas').select('id,materia,semana,tema,ciclo,estado').eq('modalidad','CPU-UNSM').in('ciclo',['GENERAL','2026-II']).in('materia',r.subject==='Lenguaje y Literatura'?['Lenguaje y Literatura','Lenguaje','Literatura']:[r.subject]);if(!library.isConnected)return;if(error){library.textContent='No se pudo consultar la Biblioteca: '+error.message;return}
 const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();const topics=r.topics.split('\n').map(x=>x.trim()).filter(Boolean);
 library.innerHTML='<h3>Biblioteca vinculada</h3><p>Se reutilizan lecciones existentes; no se copia la teoría. Coincidencias por título, sujetas a confirmación del temario oficial.</p>'+topics.map((t,i)=>{const matches=(data||[]).filter(f=>norm(f.tema)===norm(t)).sort((a,b)=>Number(b.ciclo==='GENERAL')-Number(a.ciclo==='GENERAL'));const f=matches[0];return '<div class="listitem"><strong>'+esc(t)+'</strong><p>'+(f?'Biblioteca · semana de origen '+f.semana:'Sin coincidencia exacta · pendiente de vincular')+'</p>'+(f?'<button data-acc-lesson="'+i+'">Abrir lección existente</button>':'')+'</div>'}).join('')+(topics.length?'':'<p>Temario pendiente.</p>');
 library.querySelectorAll('[data-acc-lesson]').forEach(b=>b.onclick=()=>{const t=topics[Number(b.dataset.accLesson)],f=(data||[]).filter(x=>norm(x.tema)===norm(t)).sort((a,b)=>Number(b.ciclo==='GENERAL')-Number(a.ciclo==='GENERAL'))[0];if(!f)return;bibCursoPreparacion=r.subject;bibSemanaPreparacion=Number(f.semana);page='biblioteca';render();if(!bibRows.length)bibLoad()});
 })();
 if(r.subject==='Química'&&/materia\s+y\s+energ[ií]a/i.test(r.topics)){const el=document.createElement('section');route.before(el);renderMatterStudio(el);route.hidden=true;library.hidden=true;}
 if(r.subject==='Química'&&/configuraci[oó]n\s+electr[oó]nica|distribuci[oó]n\s+electr[oó]nica|estructura\s+electr[oó]nica/i.test(r.topics)){const el=document.createElement('section');el.className='card';route.after(el);renderElectronicLesson(el);}
 if(r.subject==='Química'&&/tabla\s+peri[oó]dica|clasificaci[oó]n\s+peri[oó]dica|sistema\s+peri[oó]dico|ley\s+peri[oó]dica|propiedades\s+peri[oó]dicas/i.test(r.topics)){const chemistry=document.createElement('div');chemistry.className='card';chemistry.innerHTML='<h3>⚗ Tabla periódica interactiva</h3><p>Recurso permanente de consulta y aprendizaje.</p><button id="accPeriodic">Explorar elementos</button><div id="accPeriodicPanel"></div>';route.after(chemistry);$('accPeriodic').onclick=()=>renderPeriodicPreview($('accPeriodicPanel'));}

 $('accDelivery').value=r.delivery;$('accTopics').value=r.topics;$('accNotes').value=r.notes;
 $('accSave').onclick=async()=>{const b=$('accSave'),status=$('accStatus');b.disabled=true;const patch={delivery:$('accDelivery').value,topics:$('accTopics').value,notes:$('accNotes').value};const {data:saved,error}=await db.from('accelerated_2027_plan').update(patch).eq('id',r.id).select('id').single();if(!error&&saved)Object.assign(r,patch);if(status.isConnected)status.textContent=error?'No se guardó: '+error.message:'Planificación guardada';b.disabled=false};
 };drawWeeks();
}

function renderPeriodicPreview(root){
 const symbols='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
 const names='Hidrógeno|Helio|Litio|Berilio|Boro|Carbono|Nitrógeno|Oxígeno|Flúor|Neón|Sodio|Magnesio|Aluminio|Silicio|Fósforo|Azufre|Cloro|Argón|Potasio|Calcio|Escandio|Titanio|Vanadio|Cromo|Manganeso|Hierro|Cobalto|Níquel|Cobre|Zinc|Galio|Germanio|Arsénico|Selenio|Bromo|Kriptón|Rubidio|Estroncio|Itrio|Circonio|Niobio|Molibdeno|Tecnecio|Rutenio|Rodio|Paladio|Plata|Cadmio|Indio|Estaño|Antimonio|Telurio|Yodo|Xenón|Cesio|Bario|Lantano|Cerio|Praseodimio|Neodimio|Prometio|Samario|Europio|Gadolinio|Terbio|Disprosio|Holmio|Erbio|Tulio|Iterbio|Lutecio|Hafnio|Tantalio|Wolframio|Renio|Osmio|Iridio|Platino|Oro|Mercurio|Talio|Plomo|Bismuto|Polonio|Astato|Radón|Francio|Radio|Actinio|Torio|Protactinio|Uranio|Neptunio|Plutonio|Americio|Curio|Berkelio|Californio|Einstenio|Fermio|Mendelevio|Nobelio|Lawrencio|Rutherfordio|Dubnio|Seaborgio|Bohrio|Hassio|Meitnerio|Darmstadtio|Roentgenio|Copernicio|Nihonio|Flerovio|Moscovio|Livermorio|Teneso|Oganesón'.split('|');
 const pos=z=>{if(z===1)return [1,1];if(z===2)return [1,18];if(z<=18){let k=(z-3)%8;return [z<=10?2:3,k<2?k+1:k+11]}if(z<=54)return [z<=36?4:5,(z-19)%18+1];if(z>=57&&z<=71)return [8,z-54];if(z>=89&&z<=103)return [9,z-86];if(z<=86)return [6,z<=56?z-54:z-68];return [7,z<=88?z-86:z-100]};
 root.innerHTML='<p>Selecciona un elemento. Desliza horizontalmente en el celular.</p><div id="periodicDetail" class="listitem"></div><div style="overflow-x:auto"><div style="display:grid;grid-template-columns:repeat(18,44px);grid-template-rows:repeat(9,48px);gap:3px;width:max-content">'+symbols.map((v,i)=>{const z=i+1,[p,g]=pos(z);return '<button data-element="'+z+'" style="grid-row:'+p+';grid-column:'+g+';padding:2px;color:#fff;background:'+(p>=8?'#7c3aed':g===18?'#0369a1':g===1?'#b45309':g===17?'#be185d':'#0f766e')+';border-radius:5px"><small style="display:block">'+z+'</small><strong>'+v+'</strong></button>'}).join('')+'</div></div>';
 const show=z=>{const [p,g]=pos(z);root.querySelector('#periodicDetail').innerHTML='<h2>'+symbols[z-1]+' · '+names[z-1]+'</h2><p>Número atómico: '+z+' · Protones: '+z+' · Electrones (átomo neutro): '+z+' · Período: '+(p===8?6:p===9?7:p)+(p>=8?' · '+(p===8?'Lantánido':'Actínido'):' · Grupo: '+g)+'</p>'};root.querySelectorAll('[data-element]').forEach(b=>b.onclick=()=>show(Number(b.dataset.element)));show(1);
}

function renderElectronicLesson(root){
 const orbitals='1s 2s 2p 3s 3p 4s 3d 4p'.split(' '),cap={s:2,p:6,d:10},symbols='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr'.split(' ');
 const occupancy=z=>{let left=z;const a=orbitals.map(o=>{const n=Math.min(left,cap[o[1]]);left-=n;return n});if(z===24||z===29){a[5]--;a[6]++}return a};
 const supers=n=>String(n).split('').map(x=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(x)]).join('');
 root.innerHTML='<h2>⚗ Configuración electrónica</h2><p>Aprende desde cero: cómo se distribuyen los electrones de un átomo en su estado fundamental.</p><details open><summary>1. Átomo, niveles y subniveles</summary><p>El número atómico Z indica los protones. En un átomo neutro también indica los electrones. Los niveles se numeran 1, 2, 3… y los subniveles se denominan s, p, d, f.</p><p>s: 1 orbital, 2 electrones; p: 3 orbitales, 6 electrones; d: 5 orbitales, 10 electrones; f: 7 orbitales, 14 electrones.</p><p>Un orbital admite como máximo dos electrones con espines opuestos (Pauli). En orbitales de igual energía, se ocupa primero cada orbital con un electrón de espín paralelo antes de aparearlos (Hund).</p></details><details open><summary>2. Regla de Möller y orden de llenado</summary><p>Se ocupan primero los orbitales de menor energía según el esquema aproximado de Aufbau. En la regla n+l se prioriza el menor valor y, en empate, el menor n.</p><p style="line-height:2">1s → 2s → 2p → 3s → 3p → 4s → 3d → 4p → 5s → 4d → 5p → 6s → 4f → 5d → 6p → 7s → 5f → 6d → 7p</p><p>Excepciones: Cr y Cu no siguen el llenado simple. El simulador incluye estas dos excepciones.</p></details><h3>3. Simulador paso a paso</h3><label>Elemento neutro <select data-elec-z>'+symbols.map((v,i)=>'<option value="'+(i+1)+'" '+(i===10?'selected':'')+'>'+v+' · Z = '+(i+1)+'</option>').join('')+'</select></label><div data-elec-view></div><button data-elec-next>Agregar electrón</button> <button data-elec-all>Ver configuración completa</button> <button data-elec-reset class="secondary">Reiniciar</button><details><summary>4. Configuración abreviada, iones y valencia</summary><p>La configuración abreviada sustituye los electrones internos por el símbolo del gas noble anterior: Na = [Ne] 3s¹. Un catión pierde electrones; un anión gana electrones. Na⁺ tiene 10 electrones y Cl⁻ tiene 18. En metales de transición se retiran los electrones ns antes de los (n−1)d: Fe²⁺ = [Ar] 3d⁶.</p><p>En elementos representativos, los electrones de valencia se encuentran en el nivel externo. En metales de transición también pueden participar electrones d.</p></details><details><summary>5. Números cuánticos</summary><p>n: nivel principal; l: subnivel (s=0, p=1, d=2, f=3); mₗ: orientación, desde −l hasta +l; mₛ: espín, +½ o −½.</p></details><h3>6. Practica lo aprendido</h3><div data-elec-quiz></div>';
 let z=11,step=0;
 const draw=()=>{const a=occupancy(z);let remaining=step;const shown=a.map(n=>{const v=Math.min(n,remaining);remaining-=v;return v});root.querySelector('[data-elec-view]').innerHTML='<p><strong>'+symbols[z-1]+' · '+step+'/'+z+' electrones</strong></p><div style="display:flex;flex-wrap:wrap;gap:12px">'+orbitals.map((o,i)=>{const boxes=cap[o[1]]/2,n=shown[i];return '<div><strong>'+o+'</strong><div style="display:flex">'+Array.from({length:boxes},(_,j)=>'<span style="display:inline-flex;align-items:center;justify-content:center;border:1px solid #64748b;width:30px;height:35px;font-size:20px">'+(n>j?'↑':'')+(n>j+boxes?'↓':'')+'</span>').join('')+'</div></div>'}).join('')+'</div><p>Configuración: <strong>'+shown.map((n,i)=>n?orbitals[i]+supers(n):'').filter(Boolean).join(' ')+'</strong></p><p>'+(step===z?'Configuración completa. Suma los exponentes para verificar Z.': 'Agrega electrones y observa cómo se ocupan los orbitales. En Cr y Cu se muestra la ocupación final excepcional de forma progresiva.')+'</p>';root.querySelector('[data-elec-next]').disabled=step===z};
 root.querySelector('[data-elec-z]').onchange=e=>{z=Number(e.target.value);step=0;draw()};root.querySelector('[data-elec-next]').onclick=()=>{step=Math.min(z,step+1);draw()};root.querySelector('[data-elec-all]').onclick=()=>{step=z;draw()};root.querySelector('[data-elec-reset]').onclick=()=>{step=0;draw()};draw();
 const qs=[['¿Cuántos electrones admite un subnivel p?',['2','6','10'],1,'Tiene tres orbitales, con dos electrones como máximo en cada uno.'],['¿Cuántos electrones tiene Mg²⁺ (Z=12)?',['10','12','14'],0,'El catión perdió dos electrones: 12−2=10.'],['¿Cuál es la configuración del Na neutro?',['[Ne] 3s²','[Ar] 4s¹','[Ne] 3s¹'],2,'Tiene 11 electrones: 10 del neón y uno en 3s.'],['¿Qué regla exige ocupar orbitales degenerados individualmente antes de aparearlos?',['Pauli','Hund','Möller'],1,'La regla de Hund favorece la ocupación individual con espines paralelos.'],['¿Cuál es la configuración fundamental del Cu?',['[Ar] 3d⁹ 4s²','[Ar] 3d¹⁰ 4s¹','[Ar] 3d⁸ 4s³'],1,'El cobre presenta la excepción 3d¹⁰ 4s¹.']];
 let qi=0,score=0;const quiz=root.querySelector('[data-elec-quiz]');const next=()=>{if(qi===qs.length){quiz.innerHTML='<p>Resultado: '+score+'/'+qs.length+'</p><button>Repetir práctica</button>';quiz.querySelector('button').onclick=()=>{qi=0;score=0;next()};return}const q=qs[qi];quiz.innerHTML='<p><strong>'+q[0]+'</strong></p>'+q[1].map((o,i)=>'<button class="secondary" data-opt="'+i+'">'+o+'</button> ').join('')+'<p data-feedback></p>';quiz.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{const ok=Number(b.dataset.opt)===q[2];if(ok)score++;quiz.querySelectorAll('[data-opt]').forEach(x=>x.disabled=true);quiz.querySelector('[data-feedback]').textContent=(ok?'Correcto. ':'Revisa. ')+q[3];const btn=document.createElement('button');btn.textContent='Continuar';btn.onclick=()=>{qi++;next()};quiz.append(btn)})};next();
}

function renderMatterLesson(root){
root.innerHTML='<h2>⚗ Materia y Energía</h2><p>Objetivos: distinguir materia y energía, clasificar sustancias y mezclas, reconocer propiedades y cambios, y aplicar la conservación de la masa.</p><details open><summary>1. ¿Qué es la materia?</summary><p>Es aquello que tiene masa y ocupa espacio. El agua, el aire y el hierro son materia. La energía es una magnitud asociada a la capacidad de producir cambios o realizar trabajo; la luz transporta energía.</p><p>La masa mide la cantidad de materia en el contexto escolar; el peso es una fuerza y depende de la gravedad.</p></details><details open><summary>2. Clasificación</summary><p>Sustancias puras: elementos (Fe, O₂) y compuestos (H₂O, NaCl). Mezclas homogéneas: composición uniforme, como agua salada. Mezclas heterogéneas: regiones distinguibles, como agua y aceite.</p><p>Separación física: filtración para sólidos insolubles, decantación para fases separadas, destilación por diferencias de volatilidad y evaporación para recuperar solutos no volátiles.</p></details><details open><summary>3. Estados de la materia</summary><p>En un sólido las partículas vibran alrededor de posiciones relativamente fijas; en un líquido se desplazan manteniéndose próximas; en un gas están mucho más separadas. El plasma contiene partículas cargadas libres.</p><div data-matter-states></div><div data-matter-particles></div><p data-matter-info></p><p>Fusión: sólido → líquido. Solidificación: líquido → sólido. Vaporización: líquido → gas. Condensación: gas → líquido. Sublimación: sólido → gas. Deposición: gas → sólido.</p></details><details><summary>4. Propiedades y cambios</summary><p>Extensivas: dependen de la cantidad, como masa y volumen. Intensivas: no dependen de ella, como densidad y temperatura. Una propiedad física se observa sin cambiar la identidad química; una química describe la capacidad de reaccionar.</p><p>Derretir hielo es un cambio físico: sigue siendo H₂O. Oxidar hierro es químico: se forman nuevas sustancias.</p></details><details open><summary>5. Densidad: ejemplo y calculadora</summary><p>ρ = m/V. Si una muestra tiene 60 g y ocupa 20 cm³, su densidad es 60/20 = 3 g/cm³.</p><label>Masa (g) <input data-mass type="number" min="0" value="60"></label> <label>Volumen (cm³) <input data-vol type="number" min="0.001" value="20"></label><p data-density></p></details><details><summary>6. Energía y conservación</summary><p>La energía puede transferirse como calor o trabajo y transformarse entre formas cinética, potencial, térmica y química. El calor es energía transferida por diferencia de temperatura. En un sistema aislado la energía total se conserva. En una reacción química ordinaria en sistema cerrado, la masa total de reactivos y productos se conserva.</p><p>Ejemplo: si reaccionan completamente 12 g de carbono con 32 g de oxígeno, se obtienen 44 g de dióxido de carbono.</p></details><details><summary>7. Errores frecuentes</summary><p>No confundir masa con peso, calor con temperatura, mezcla homogénea con compuesto, ni cambio de estado con reacción química. La densidad no aumenta simplemente por tener más cantidad de la misma sustancia en iguales condiciones.</p></details><h3>Practica lo aprendido</h3><div data-matter-quiz></div>';
const states=['Sólido','Líquido','Gas'];const info=['Partículas próximas y ordenadas; forma y volumen definidos.','Partículas próximas y móviles; volumen definido y forma variable.','Partículas separadas; forma y volumen variables.'];const draw=k=>{root.querySelector('[data-matter-info]').textContent=info[k];root.querySelector('[data-matter-particles]').innerHTML='<svg viewBox="0 0 300 150" style="width:100%;max-width:360px;border:1px solid #64748b;border-radius:8px" aria-label="'+states[k]+'">'+Array.from({length:24},(_,i)=>{let x=k===0?100+(i%6)*20:k===1?65+(i%8)*24+((i*7)%9):15+(i*67)%270;let y=k===0?65+Math.floor(i/6)*20:k===1?75+Math.floor(i/8)*24+((i*3)%8):12+(i*37)%125;return '<circle cx="'+x+'" cy="'+y+'" r="7" fill="#0d9488"/>'}).join('')+'</svg><small>Modelo esquemático, no a escala.</small>'};root.querySelector('[data-matter-states]').innerHTML=states.map((x,i)=>'<button data-state="'+i+'">'+x+'</button> ').join('');root.querySelectorAll('[data-state]').forEach(b=>b.onclick=()=>draw(Number(b.dataset.state)));draw(0);
const density=()=>{const m=Number(root.querySelector('[data-mass]').value),v=Number(root.querySelector('[data-vol]').value);root.querySelector('[data-density]').textContent=m>=0&&v>0?'Densidad = '+m+' / '+v+' = '+Number((m/v).toFixed(4))+' g/cm³':'Introduce masa no negativa y volumen positivo.'};root.querySelectorAll('[data-mass],[data-vol]').forEach(x=>x.oninput=density);density();
const qs=[['¿Cuál es una mezcla homogénea?',['Agua salada','Agua y aceite','Hierro puro'],0,'La sal disuelta forma una fase uniforme.'],['¿Qué cambio es químico?',['Fusión del hielo','Oxidación del hierro','Evaporación del agua'],1,'La oxidación produce sustancias nuevas.'],['Una muestra de 80 g ocupa 20 cm³. ¿Cuál es su densidad?',['0,25 g/cm³','4 g/cm³','1600 g/cm³'],1,'Divide 80 entre 20.'],['¿Cuál es una propiedad intensiva?',['Masa','Volumen','Densidad'],2,'La densidad no depende de la cantidad en iguales condiciones.'],['¿Qué método separa arena insoluble del agua?',['Filtración','Destilación','Fusión'],0,'El filtro retiene las partículas sólidas.'],['En un sistema cerrado reaccionan 10 g y 15 g. ¿Masa total final?',['5 g','15 g','25 g'],2,'La masa total se conserva.']];let i=0,score=0;const qroot=root.querySelector('[data-matter-quiz]');const quiz=()=>{if(i===qs.length){qroot.innerHTML='<p>Resultado: '+score+'/'+qs.length+'</p><button>Repetir</button>';qroot.querySelector('button').onclick=()=>{i=0;score=0;quiz()};return}const q=qs[i];qroot.innerHTML='<p>'+q[0]+'</p>'+q[1].map((o,j)=>'<button data-choice="'+j+'">'+o+'</button> ').join('')+'<p data-result></p>';qroot.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{const ok=Number(b.dataset.choice)===q[2];if(ok)score++;qroot.querySelectorAll('[data-choice]').forEach(x=>x.disabled=true);qroot.querySelector('[data-result]').textContent=(ok?'Correcto. ':'Revisa. ')+q[3];const n=document.createElement('button');n.textContent='Continuar';n.onclick=()=>{i++;quiz()};qroot.append(n)})};quiz();
}

function renderMatterStudio(root){
root.innerHTML=`<style>
.ms{font-family:inherit;color:#18304b;background:#f5f8ff;border-radius:22px;padding:12px;overflow:hidden}.ms *{box-sizing:border-box}.ms h2,.ms h3{color:inherit;margin:8px 0}.ms p{line-height:1.55;margin:8px 0}.mshero{background:linear-gradient(125deg,#312e81,#2563eb 55%,#0891b2);color:white;padding:24px 18px;border-radius:20px;position:relative;overflow:hidden}.mshero h2{color:white;font-size:30px}.mshero small{color:#dbeafe}.msnav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:14px 0}.ms button{white-space:normal;min-height:44px}.msnav button,.mschoices button{background:white;color:#23436a;border:1px solid #cbdcf5;border-radius:13px;padding:12px 8px}.msnav button[aria-pressed=true],.mschoices button[aria-pressed=true]{background:#4338ca;color:white;border-color:#4338ca}.msbody{background:white;border-radius:18px;padding:16px;box-shadow:0 4px 18px #23436a12}.msgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}.mstile{border-radius:14px;padding:14px;background:#e0f2fe;color:#164e63}.mstile:nth-child(2n){background:#fef3c7;color:#78350f}.mstile:nth-child(3n){background:#ede9fe;color:#4c1d95}.msnote{background:#dcfce7;color:#14532d;padding:12px;border-radius:12px;margin:12px 0}.mschoices{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}.mschoices button{flex:1}.msstage{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px;align-items:center;background:linear-gradient(#e0f2fe,#f0f9ff);border-radius:16px;padding:10px}.msstage svg{width:100%;height:auto}.msdot{animation:msfloat var(--t) ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}@keyframes msfloat{to{transform:translate(var(--dx),var(--dy))}}@media(prefers-reduced-motion:reduce){.msdot{animation:none}}.msprogress{height:8px;background:#dbeafe;border-radius:8px;overflow:hidden;margin:12px 0}.msprogress i{display:block;background:#14b8a6;height:100%;transition:width .3s}.ms input{color:#18304b;background:white}
</style><div class="ms"><div class="mshero"><small>LABORATORIO VIRTUAL · QUÍMICA</small><h2>Materia y energía</h2><p>¿Por qué el hielo se derrite y el agua se convierte en vapor? Descúbrelo experimentando.</p><span style="font-size:42px">🧊 💧 ☁️</span></div><div class="msprogress"><i></i></div><small data-msprogress></small><div class="msnav"></div><div class="msbody"></div></div>`;
const nav=root.querySelector('.msnav'),body=root.querySelector('.msbody'),done=new Set();let active=0;
const names=['🔎 Descubre','🧩 Clasifica','🧊 Experimenta','⚖️ Calcula','⚡ Energía','🏆 Desafío'];
const tiles=arr=>'<div class="msgrid">'+arr.map(x=>'<div class="mstile"><div style="font-size:30px">'+x[0]+'</div><strong>'+x[1]+'</strong><p>'+x[2]+'</p></div>').join('')+'</div>';
const note=x=>'<div class="msnote">'+x+'</div>';
const update=()=>{root.querySelector('.msprogress i').style.width=done.size/6*100+'%';root.querySelector('[data-msprogress]').textContent=done.size+' de 6 estaciones completadas en esta visita';};
const finish=()=>{const b=document.createElement('button');b.textContent=active===5?'Finalizar recorrido':'Completar y continuar →';b.style.cssText='margin-top:16px;width:100%;background:#4338ca;color:white';b.onclick=()=>{done.add(active);update();if(active<5)show(active+1);else b.textContent='✓ Recorrido completado'};body.append(b)};
const show=k=>{active=k;nav.innerHTML=names.map((n,i)=>'<button aria-pressed="'+(i===k)+'" data-msnav="'+i+'">'+n+'</button>').join('');nav.querySelectorAll('button').forEach(b=>b.onclick=()=>show(Number(b.dataset.msnav)));body.innerHTML='';
if(k===0){body.innerHTML='<h3>Todo comienza con la materia</h3><p>La materia tiene masa y ocupa espacio. La energía permite producir cambios o realizar trabajo.</p>'+tiles([['💧','Agua','Tiene masa y ocupa volumen.'],['🎈','Aire','Aunque no lo veas, ocupa espacio.'],['☀️','Luz','Transporta energía; no es materia ordinaria.'],['⚖️','Masa y peso','La masa se mide en kg; el peso es una fuerza en N.']])+note('Idea clave: la masa no cambia por trasladarte a la Luna, pero tu peso sí.');finish()}
if(k===1){body.innerHTML='<h3>El mapa de la materia</h3><div style="text-align:center;background:#4338ca;color:white;padding:12px;border-radius:12px;font-weight:bold">MATERIA</div><div style="text-align:center;font-size:24px;color:#4338ca">↙　↘</div>'+tiles([['🧪','Sustancias puras','Composición definida: elementos (Fe) y compuestos (H₂O).'],['🥗','Mezclas','Homogéneas: agua salada. Heterogéneas: agua y aceite.']])+'<h3>¿Cómo las separamos?</h3>'+tiles([['☕','Filtración','Retiene sólidos insolubles.'],['🫗','Decantación','Separa fases por densidad.'],['🌡️','Destilación','Diferencias de volatilidad.'],['☀️','Evaporación','Recupera solutos no volátiles.']])+note('Un compuesto no se separa en sus elementos mediante métodos físicos ordinarios.');finish()}
if(k===2){body.innerHTML='<h3>Una sustancia, tres estados</h3><p>Observa el agua a escala cotidiana y su modelo de partículas.</p><div class="mschoices"><button data-st="0">🧊 Hielo</button><button data-st="1">💧 Agua</button><button data-st="2">♨️ Vapor</button></div><div class="msstage"></div><p data-stinfo></p><h3>Cambios de estado</h3>'+tiles([['🧊 → 💧','Fusión','Absorbe energía.'],['💧 → ♨️','Vaporización','Absorbe energía.'],['♨️ → 💧','Condensación','Libera energía.'],['💧 → 🧊','Solidificación','Libera energía.'],['🧊 → ♨️','Sublimación','Sólido a gas.'],['♨️ → 🧊','Deposición','Gas a sólido.']])+note('Las moléculas siguen siendo H₂O. El vapor de agua es invisible; la nube blanca visible contiene gotitas. El plasma es otro estado con partículas cargadas libres.');
const draw=j=>{body.querySelectorAll('[data-st]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.st)===j));const picture=['<polygon points="35,55 90,28 150,53 95,83" fill="#e0f2fe"/><polygon points="35,55 95,83 95,145 35,117" fill="#38bdf8"/><polygon points="95,83 150,53 150,117 95,145" fill="#0284c7"/><path d="M46 63L85 82V130" stroke="white" stroke-width="4" fill="none"/>','<path d="M35 25L48 145H145L158 25" stroke="#64748b" stroke-width="4" fill="white" fill-opacity=".4"/><path d="M43 70Q70 60 98 70T151 70L143 141H50Z" fill="#38bdf8"/><path d="M49 81Q78 71 108 81" stroke="white" stroke-width="3" fill="none"/>','<path d="M35 112H155L140 148H50Z" fill="#64748b"/><path d="M55 112Q95 85 135 112" fill="#94a3b8"/><g stroke="#64748b" stroke-width="3" stroke-dasharray="5 7" fill="none"><path d="M65 94Q40 70 65 50T65 10"/><path d="M95 94Q70 70 95 50T95 10"/><path d="M125 94Q100 70 125 50T125 10"/></g>'][j];body.querySelector('.msstage').innerHTML='<div><svg viewBox="0 0 190 160" aria-label="'+['Cubo de hielo','Vaso con agua','Vapor representado con líneas'][j]+'">'+picture+'</svg><strong>'+['Hielo','Agua líquida','Vapor de agua (esquema)'][j]+'</strong></div><div><svg viewBox="0 0 190 160"><rect x="3" y="3" width="184" height="154" rx="10" fill="#fff" stroke="#93c5fd"/>'+Array.from({length:24},(_,i)=>{const x=j===0?45+i%6*20:j===1?18+i%8*21+(i*7%5):18+i*47%150,y=j===0?65+Math.floor(i/6)*20:j===1?92+Math.floor(i/8)*21+(i*3%5):18+i*37%120;return '<circle class="msdot" cx="'+x+'" cy="'+y+'" r="6" fill="#2563eb" style="--dx:'+((i%2?1:-1)*(j===0?1:j===1?5:13))+'px;--dy:'+((i%3-1)*(j===0?1:j===1?5:13))+'px;--t:'+(0.5+i%5*.22)+'s"/>'}).join('')+'</svg><strong>Modelo molecular</strong></div>';body.querySelector('[data-stinfo]').textContent=['Forma y volumen definidos. Las partículas vibran cerca de posiciones fijas.','Volumen definido, forma del recipiente. Las partículas próximas se desplazan.','Forma y volumen variables. Las partículas se desplazan por todo el recipiente.'][j]};body.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>draw(Number(b.dataset.st)));draw(0);finish()}
if(k===3){body.innerHTML='<h3>Propiedades y densidad</h3>'+tiles([['📦','Extensivas','Masa y volumen dependen de la cantidad.'],['🌡️','Intensivas','Densidad y temperatura no dependen de la cantidad.'],['🧊','Cambio físico','El hielo se derrite sin cambiar su identidad química.'],['🔩','Cambio químico','El hierro se oxida y forma nuevas sustancias.']])+'<h3>Laboratorio de densidad</h3><p>ρ = masa / volumen</p><label>Masa (g)<input type="number" min="0" value="60" data-mm></label><label>Volumen (cm³)<input type="number" min="0.001" value="20" data-mv></label><div class="msnote" data-md></div>';const calc=()=>{const a=body.querySelector('[data-mm]'),b=body.querySelector('[data-mv]'),m=Number(a.value),v=Number(b.value);body.querySelector('[data-md]').textContent=a.value!==''&&b.value!==''&&m>=0&&v>0?'ρ = '+m+' ÷ '+v+' = '+Number((m/v).toFixed(4))+' g/cm³':'Ingresa valores válidos.'};body.querySelectorAll('input').forEach(x=>x.oninput=calc);calc();finish()}
if(k===4){body.innerHTML='<h3>La energía se transforma</h3>'+tiles([['🏃','Cinética','Asociada al movimiento.'],['⛰️','Potencial','Asociada a posición o configuración.'],['🔥','Térmica','Asociada a la agitación microscópica.'],['🔋','Química','Asociada a la configuración química.']])+'<p>El calor es energía transferida por diferencia de temperatura. La energía total de un sistema aislado se conserva.</p><h3>Conservación de la masa</h3><div class="mstile" style="text-align:center;font-size:20px">12 g C + 32 g O₂ → 44 g CO₂</div>'+note('En una reacción química ordinaria en sistema cerrado, la masa total se conserva.');finish()}
if(k===5){const qs=[['¿Qué ejemplo es una mezcla homogénea?',['Agua salada','Agua y aceite','Hierro puro'],0,'La sal disuelta forma una fase uniforme.'],['¿Qué cambio forma sustancias nuevas?',['Fusión','Oxidación','Evaporación'],1,'La oxidación es una reacción química.'],['80 g ocupan 20 cm³. ¿Densidad?',['0,25','4','1600'],1,'80 ÷ 20 = 4 g/cm³.'],['¿Qué propiedad es intensiva?',['Masa','Volumen','Densidad'],2,'No depende de la cantidad.'],['¿Cómo separar arena del agua?',['Filtración','Fusión','Evaporación'],0,'El filtro retiene la arena.'],['10 g y 15 g reaccionan en un sistema cerrado. ¿Masa final?',['5 g','15 g','25 g'],2,'La masa total se conserva.']];let i=0,score=0;const draw=()=>{if(i===qs.length){body.innerHTML='<h3>🏆 Reto terminado</h3><div class="msnote">Aciertos: '+score+' de '+qs.length+'</div><button data-retry>Volver a intentar</button>';body.querySelector('[data-retry]').onclick=()=>show(5);finish();return}const q=qs[i];body.innerHTML='<small>RETO '+(i+1)+' / '+qs.length+'</small><h3>'+q[0]+'</h3><div class="mschoices" style="flex-direction:column">'+q[1].map((o,j)=>'<button data-q="'+j+'">'+o+'</button>').join('')+'</div><div data-feedback></div>';body.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const ok=Number(b.dataset.q)===q[2];if(ok)score++;body.querySelectorAll('[data-q]').forEach(x=>{x.disabled=true;if(Number(x.dataset.q)===q[2])x.style.background='#bbf7d0'});body.querySelector('[data-feedback]').innerHTML=note((ok?'✓ ¡Correcto! ':'Revisa: ')+q[3])+'<button data-next>Continuar →</button>';body.querySelector('[data-next]').onclick=()=>{i++;draw()}})};draw()}
update()};show(0);
}
