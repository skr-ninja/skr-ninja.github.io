const year=document.querySelector("#year");
if(year)year.textContent=new Date().getFullYear();

const menuButton=document.querySelector(".menu-toggle");
const nav=document.querySelector(".nav");

menuButton?.addEventListener("click",()=>{
  const open=nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded",String(open));
});

nav?.querySelectorAll("a").forEach(link=>{
  link.addEventListener("click",()=>{
    nav.classList.remove("open");
    menuButton?.setAttribute("aria-expanded","false");
  });
});

const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if(window.gsap&&window.ScrollTrigger&&!reduceMotion){
  gsap.registerPlugin(ScrollTrigger);
  gsap.from(".hero-copy > *",{
    y:24,opacity:0,duration:.85,stagger:.11,ease:"power3.out"
  });
  gsap.utils.toArray(".section-kicker,.intro-grid,.principles article,.skill-card,.project-card,.approach-steps > div,.contact-panel")
    .forEach(element=>{
      gsap.from(element,{
        y:28,opacity:0,duration:.7,
        scrollTrigger:{trigger:element,start:"top 88%",once:true}
      });
    });
}

async function initThree(){
  const canvas=document.querySelector("#hero-canvas");
  if(!canvas)return;

  let renderer;
  let resizeObserver;
  let intersectionObserver;
  let animationFrame=0;
  let inViewport=true;
  let disposed=false;

  const stop=()=>{
    if(animationFrame){
      cancelAnimationFrame(animationFrame);
      animationFrame=0;
    }
  };

  try{
    const THREE=await import("three");
    if(disposed)return;

    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(42,1,.1,100);
    camera.position.z=8;

    renderer=new THREE.WebGLRenderer({
      canvas,
      alpha:true,
      antialias:true,
      powerPreference:"low-power"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));

    const group=new THREE.Group();
    scene.add(group);

    const outer=new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.72,2),
      new THREE.MeshBasicMaterial({
        color:0x718cff,wireframe:true,transparent:true,opacity:.62
      })
    );
    const inner=new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.22,1),
      new THREE.MeshBasicMaterial({
        color:0x64e5e0,wireframe:true,transparent:true,opacity:.22
      })
    );
    const ring=new THREE.Mesh(
      new THREE.TorusGeometry(2.42,.008,8,180),
      new THREE.MeshBasicMaterial({
        color:0x64e5e0,transparent:true,opacity:.48
      })
    );
    ring.rotation.x=1.12;
    group.add(outer,inner,ring);

    const draw=()=>{
      if(disposed||document.hidden||!inViewport)return;
      renderer.render(scene,camera);
    };

    const animate=()=>{
      animationFrame=0;
      if(disposed||document.hidden||!inViewport||reduceMotion)return;
      group.rotation.y+=.0025;
      ring.rotation.z-=.0018;
      renderer.render(scene,camera);
      animationFrame=requestAnimationFrame(animate);
    };

    const start=()=>{
      if(disposed||document.hidden||!inViewport)return;
      if(reduceMotion){
        draw();
      }else if(!animationFrame){
        animationFrame=requestAnimationFrame(animate);
      }
    };

    const resize=()=>{
      const rect=canvas.getBoundingClientRect();
      const width=Math.max(rect.width,1);
      const height=Math.max(rect.height,1);
      renderer.setSize(width,height,false);
      camera.aspect=width/height;
      camera.updateProjectionMatrix();
      if(reduceMotion)draw();
    };

    resizeObserver=new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    if("IntersectionObserver" in window){
      intersectionObserver=new IntersectionObserver(entries=>{
        inViewport=entries.some(entry=>entry.isIntersecting);
        if(inViewport)start();
        else stop();
      },{rootMargin:"100px"});
      intersectionObserver.observe(canvas);
    }

    const onVisibilityChange=()=>{
      if(document.hidden)stop();
      else start();
    };
    document.addEventListener("visibilitychange",onVisibilityChange);

    const cleanup=event=>{
      if(event?.persisted)return;
      disposed=true;
      stop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange",onVisibilityChange);
      outer.geometry.dispose();
      outer.material.dispose();
      inner.geometry.dispose();
      inner.material.dispose();
      ring.geometry.dispose();
      ring.material.dispose();
      renderer?.dispose();
    };
    window.addEventListener("pagehide",cleanup,{once:true});

    start();
  }catch(error){
    stop();
    console.warn("3D visual unavailable; the page remains usable.",error);
  }
}

initThree();
