import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x071126);
    scene.fog = new THREE.FogExp2(0x071126, 0.008);

    const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 1200);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(innerWidth, innerHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    document.body.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0x9acbff, 0x182035, 2.0);
    scene.add(hemi);
    const moon = new THREE.DirectionalLight(0xb9d8ff, 2.4);
    moon.position.set(-35, 65, 25);
    moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024);
    moon.shadow.camera.left = -90; moon.shadow.camera.right = 90;
    moon.shadow.camera.top = 90; moon.shadow.camera.bottom = -90;
    scene.add(moon);

    const mat = (color, roughness=.75, metalness=.05, emissive=0x000000) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity: .7 });

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(700,700), mat(0x18253a));
    ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; scene.add(ground);

    // City road grid
    const roadMat = mat(0x111827, .95);
    const lineMat = new THREE.MeshBasicMaterial({color:0x63c9e8});
    for (let i=-5;i<=5;i++) {
      const road1 = new THREE.Mesh(new THREE.BoxGeometry(12,.08,650), roadMat);
      road1.position.set(i*48,.045,0); scene.add(road1);
      const road2 = new THREE.Mesh(new THREE.BoxGeometry(650,.08,12), roadMat);
      road2.position.set(0,.046,i*48); scene.add(road2);
      const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(.16,.09,650), lineMat);
      stripe1.position.set(i*48+5,.1,0); scene.add(stripe1);
      const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(650,.09,.16), lineMat);
      stripe2.position.set(0,.1,i*48+5); scene.add(stripe2);
    }

    // Procedural futuristic buildings
    const buildingMats = [0x263b59,0x34466a,0x1c3150,0x3a315f,0x203d4b].map(c=>mat(c,.55,.35));
    const windowMat = new THREE.MeshBasicMaterial({color:0x65dfff});
    for (let x=-6;x<=6;x++) for (let z=-6;z<=6;z++) {
      if (Math.abs(x)%1===0 && Math.abs(z)%1===0 && (Math.abs(x)%2===0 || Math.abs(z)%2===0)) continue;
      const bx=x*48 + (Math.random()-.5)*12;
      const bz=z*48 + (Math.random()-.5)*12;
      if (Math.abs(bx)<22 && Math.abs(bz)<22) continue;
      const w=12+Math.random()*12, d=12+Math.random()*12, h=12+Math.random()*65;
      const building=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),buildingMats[Math.floor(Math.random()*buildingMats.length)]);
      building.position.set(bx,h/2,bz); building.castShadow=true; building.receiveShadow=true; scene.add(building);
      // sparse glowing facade strips
      for(let k=0;k<Math.min(5,Math.floor(h/12));k++){
        const strip=new THREE.Mesh(new THREE.BoxGeometry(w*.72,.22,.12),windowMat);
        strip.position.set(bx,h*.2+k*10,bz+d/2+.07); scene.add(strip);
      }
      const roof=new THREE.Mesh(new THREE.BoxGeometry(w*.35,.8,d*.35),mat(0x526b91,.4,.5,0x132c55));
      roof.position.set(bx,h+.4,bz); scene.add(roof);
    }

    // Portal landmark
    const portalGroup = new THREE.Group();
    portalGroup.position.set(0,0,-62);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(8,.75,18,80), new THREE.MeshStandardMaterial({color:0x53eaff, emissive:0x147dff, emissiveIntensity:2.2, metalness:.5, roughness:.2}));
    ring.position.y=10; portalGroup.add(ring);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(7.3,64), new THREE.MeshBasicMaterial({color:0x4022a8, transparent:true, opacity:.35, side:THREE.DoubleSide}));
    inner.position.y=10; portalGroup.add(inner);
    const portalLight = new THREE.PointLight(0x4a65ff,45,75); portalLight.position.set(0,10,0); portalGroup.add(portalLight);
    for(let i=0;i<28;i++){
      const orb=new THREE.Mesh(new THREE.SphereGeometry(.12+Math.random()*.18,8,8),new THREE.MeshBasicMaterial({color:i%2?0x4cecff:0xb16bff}));
      const a=Math.random()*Math.PI*2, r=9+Math.random()*4;
      orb.position.set(Math.cos(a)*r,5+Math.random()*13,Math.sin(a)*r); portalGroup.add(orb);
    }
    scene.add(portalGroup);

    // Player placeholder
    const player = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(.7,1.15,5,10), mat(0x202e49,.45,.25,0x07152d));
    body.position.y=1.45; body.castShadow=true; player.add(body);
    const visor = new THREE.Mesh(new THREE.SphereGeometry(.48,16,12), new THREE.MeshStandardMaterial({color:0x9ceeff,emissive:0x168aff,emissiveIntensity:1.2,metalness:.6,roughness:.2}));
    visor.scale.set(1,.62,.7); visor.position.set(0,2.35,-.12); player.add(visor);
    const glow = new THREE.PointLight(0x35cfff,2,8); glow.position.y=2; player.add(glow);
    player.position.set(0,0,10); scene.add(player);

    // A few street lamps
    for(let x=-4;x<=4;x+=2) for(let z=-4;z<=4;z+=2) {
      const px=x*48+10, pz=z*48+10;
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,7,8),mat(0x667b9b,.5,.7));
      pole.position.set(px,3.5,pz); scene.add(pole);
      const bulb=new THREE.PointLight(0x5fcfff,3,22); bulb.position.set(px,7,pz); scene.add(bulb);
    }

    const modes=['THIRD-PERSON','FIRST-PERSON','DRONE'];
    let cameraMode=0, paused=false, verticalVelocity=0, grounded=true;
    let yaw=0, droneHeight=24, moveX=0, moveY=0;
    const modeLabel=document.getElementById('modeLabel');
    const cameraBtn=document.getElementById('cameraBtn');
    function setMode(n){ cameraMode=(n+3)%3; const label=modes[cameraMode]; modeLabel.textContent='CAMERA: '+label; cameraBtn.textContent='CAMERA: '+label; }
    cameraBtn.addEventListener('click',()=>setMode(cameraMode+1));

    // Virtual joystick
    const base=document.getElementById('stickBase'), knob=document.getElementById('stick');
    let stickPointer=null;
    function moveStick(e){
      const r=base.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
      let dx=e.clientX-cx, dy=e.clientY-cy, max=36, len=Math.hypot(dx,dy);
      if(len>max){dx=dx/len*max;dy=dy/len*max;}
      knob.style.transform=`translate(${dx}px,${dy}px)`;
      moveX=dx/max; moveY=dy/max;
    }
    base.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;base.setPointerCapture(e.pointerId);moveStick(e);});
    base.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)moveStick(e);});
    function releaseStick(){stickPointer=null;moveX=0;moveY=0;knob.style.transform='translate(0,0)';}
    base.addEventListener('pointerup',releaseStick); base.addEventListener('pointercancel',releaseStick);

    // Swipe camera rotation (right side of screen)
    let lookPointer=null,lastX=0;
    renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientX>innerWidth*.35){lookPointer=e.pointerId;lastX=e.clientX;}});
    renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId===lookPointer){yaw-=(e.clientX-lastX)*.006;lastX=e.clientX;}});
    renderer.domElement.addEventListener('pointerup',()=>lookPointer=null);
    renderer.domElement.addEventListener('pointercancel',()=>lookPointer=null);

    document.getElementById('jumpBtn').addEventListener('click',()=>{if(grounded && cameraMode!==2){verticalVelocity=8;grounded=false;}});
    document.getElementById('droneUpBtn').addEventListener('click',()=>{if(cameraMode===2)droneHeight=Math.min(100,droneHeight+8);});
    document.getElementById('droneDownBtn').addEventListener('click',()=>{if(cameraMode===2)droneHeight=Math.max(8,droneHeight-8);});
    document.getElementById('interactBtn').addEventListener('click',()=>{
      const dist=player.position.distanceTo(portalGroup.position);
      document.getElementById('hint').textContent=dist<24?'PORTAL DETECTED · New dimensions coming soon':'Find the glowing portal in the city';
    });
    const pauseOverlay=document.getElementById('pauseOverlay');
    function togglePause(v){paused=v;pauseOverlay.classList.toggle('show',paused);}
    document.getElementById('pauseBtn').addEventListener('click',()=>togglePause(true));
    document.getElementById('resumeBtn').addEventListener('click',()=>togglePause(false));

    const clock=new THREE.Clock();
    function animate(){
      requestAnimationFrame(animate);
      const dt=Math.min(clock.getDelta(),.04);
      portalGroup.rotation.y+=dt*.16;
      ring.rotation.z=Math.sin(clock.elapsedTime*.8)*.06;
      if(!paused){
        const speed=cameraMode===2?24:13;
        const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
        const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
        const direction=forward.multiplyScalar(-moveY).add(right.multiplyScalar(moveX));
        if(direction.lengthSq()>0) direction.normalize();
        player.position.addScaledVector(direction,speed*dt);
        if(direction.lengthSq()>0) player.rotation.y=Math.atan2(direction.x,direction.z);
        if(cameraMode!==2){
          verticalVelocity-=22*dt; player.position.y+=verticalVelocity*dt;
          if(player.position.y<=0){player.position.y=0;verticalVelocity=0;grounded=true;}
        } else {
          player.position.y=0;
        }
      }

      const target=new THREE.Vector3(player.position.x,player.position.y+1.6,player.position.z);
      if(cameraMode===0){
        const offset=new THREE.Vector3(Math.sin(yaw)*8,5,Math.cos(yaw)*8);
        camera.position.copy(target).add(offset); camera.lookAt(target);
      } else if(cameraMode===1){
        camera.position.set(player.position.x,player.position.y+2.35,player.position.z);
        camera.rotation.set(0,yaw+Math.PI,0);
      } else {
        const offset=new THREE.Vector3(Math.sin(yaw)*droneHeight*.55,droneHeight,Math.cos(yaw)*droneHeight*.55);
        camera.position.copy(target).add(offset); camera.lookAt(target);
      }
      renderer.render(scene,camera);
    }
    animate();

    addEventListener('resize',()=>{
      camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
      renderer.setSize(innerWidth,innerHeight);
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
    });

    setTimeout(()=>{
      const loading=document.getElementById('loading');
      loading.style.opacity='0';
      setTimeout(()=>loading.remove(),750);
    },1300);
