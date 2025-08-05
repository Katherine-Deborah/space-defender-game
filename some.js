
var Colors = {
	red:0xf25346,
	white:0xd8d0d1,
	brown:0x59332e,
	pink:0xF5986E,
	brownDark:0x23190f,
	blue:0x68c3c0,
};

window.addEventListener('load', init, false);

// initializing functions
function init(){
    createScene();
    createLights();

    createMoon();
    createSpace();
    createSpaceship();

    document.addEventListener('mousemove', handleMouseMove, false);

    loop();
}

//------------Scene Creation--------------
var scene,
		camera, fieldOfView, aspectRatio, nearPlane, farPlane, HEIGHT, WIDTH,
		renderer, container;

function createScene() {
	HEIGHT = window.innerHeight;
	WIDTH = window.innerWidth;

	scene = new THREE.Scene();

	scene.fog = new THREE.Fog(0xf7d9aa, 100, 950);
	
	aspectRatio = WIDTH / HEIGHT;
	fieldOfView = 60;
	nearPlane = 1;
	farPlane = 10000;
	camera = new THREE.PerspectiveCamera(
		fieldOfView,
		aspectRatio,
		nearPlane,
		farPlane
		);
	
	camera.position.x = 0;
	camera.position.z = 200;
	camera.position.y = 100;
	
	renderer = new THREE.WebGLRenderer({ 
		alpha: true, 
        antialias: true 
	});

	renderer.setSize(WIDTH, HEIGHT);
	
	renderer.shadowMap.enabled = true;
	
	container = document.getElementById('world');
	container.appendChild(renderer.domElement);
	window.addEventListener('resize', handleWindowResize, false);
    console.log("Scene is created");
}

function handleWindowResize() {
	HEIGHT = window.innerHeight;
	WIDTH = window.innerWidth;
	renderer.setSize(WIDTH, HEIGHT);
	camera.aspect = WIDTH / HEIGHT;
	camera.updateProjectionMatrix();
}

//-------------------Adding Lights--------------------
var hemisphereLight, shadowLight;

function createLights() {
	hemisphereLight = new THREE.HemisphereLight(0xaaaaaa,0x000000, .9)
	shadowLight = new THREE.DirectionalLight(0xffffff, .9);
    
    ambientLight = new THREE.AmbientLight(0xdc8874, .5);
    scene.add(ambientLight);

    shadowLight.position.set(150, 350, 350);
	shadowLight.castShadow = true;

	shadowLight.shadow.camera.left = -400;
	shadowLight.shadow.camera.right = 400;
	shadowLight.shadow.camera.top = 400;
	shadowLight.shadow.camera.bottom = -400;
	shadowLight.shadow.camera.near = 1;
	shadowLight.shadow.camera.far = 1000;

	shadowLight.shadow.mapSize.width = 2048;
	shadowLight.shadow.mapSize.height = 2048;
	
	scene.add(hemisphereLight);  
	scene.add(shadowLight);
    console.log("Lights are added!")
}

//-----------------MOON-----------------------

Moon = function () {
   var geom = new THREE.SphereGeometry(650, 50, 50); // Radius 300, 50 segments for smoothness
    var l = geom.vertices.length;

    this.craters = [];
    for (var i = 0; i < l; i++) {
        var v = geom.vertices[i];

        this.craters.push({
            y: v.y,
            x: v.x,
            z: v.z,
            ang: Math.random() * Math.PI * 2,
            amp: 2 + Math.random() * 5,
            speed: 0.01 + Math.random() * 0.02
        });
    }

    var textureURL = "https://s3-us-west-2.amazonaws.com/s.cdpn.io/17271/lroc_color_poles_1k.jpg"; 
    var textureLoader = new THREE.TextureLoader();
    var texture = textureLoader.load( textureURL );
    var mat = new THREE.MeshPhongMaterial({
        color: Colors.white,
        map: texture,
        emissive: 0x444444, // Slight glow
        shading: THREE.FlatShading,
        bumpMap: null, // Optionally add a bump texture
        bumpScale: 0.05, // Scale for the bump map
    });

    var innerGeom = new THREE.SphereGeometry(650, 50, 50); // Inner radius slightly smaller

    var innerMat = new THREE.MeshBasicMaterial({
        color: 0xffffff, // Solid white
        side: THREE.BackSide, // Render only the inside surface
    });

    this.mesh = new THREE.Mesh(geom, mat);
    this.innerMesh = new THREE.Mesh(innerGeom, innerMat);

    this.tmesh = new THREE.Object3D();
    this.mesh.add(this.mesh);
    this.mesh.add(this.innerMesh);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
};

Moon.prototype.moveCraters = function () {
    var verts = this.mesh.geometry.vertices;
    var l = verts.length;

    for (var i = 0; i < l; i++) {
        var v = verts[i];
        var vprops = this.craters[i];

        v.x = vprops.x + Math.cos(vprops.ang) * vprops.amp;
        v.y = vprops.y + Math.sin(vprops.ang) * vprops.amp;

      vprops.ang += vprops.speed;
    }

    this.mesh.geometry.verticesNeedUpdate = true;

    this.mesh.rotation.y += 0.001; // Slow rotation
};

var moon;
function createMoon(){
    moon = new Moon();
    moon.mesh.position.y = -600;
    scene.add(moon.mesh);
}

//--------------------------Space-------------------------------

Star = function () {
    this.mesh = new THREE.Object3D();

    var geom = new THREE.TetrahedronGeometry(5, 0); // Basic 4-sided polyhedron

    var mat = new THREE.MeshPhongMaterial({
        color: 0xffd700, // Golden color
        emissive: 0xffff33, // Light glow effect
        shininess: 100,
        specular: 0xffffff, // Adds sparkle
    });

    var nSpikes = 5 + Math.floor(Math.random() * 2);

    for (var i = 0; i < nSpikes; i++) {
        var m = new THREE.Mesh(geom, mat);

        m.position.x = 20;
        m.position.y = 20;
        m.position.z = 20;

        m.rotation.x = Math.random() * Math.PI * 2;
        m.rotation.y = Math.random() * Math.PI * 2;
        m.rotation.z = Math.random() * Math.PI * 2;

        var s = 0.5 + Math.random() * 1.5;
        m.scale.set(s, s, s);

        m.castShadow = true;
        m.receiveShadow = true;

        this.mesh.add(m);
    }
};


Space = function(){
    this.mesh = new THREE.Object3D();
    this.nStars = 100;

    var stepAngle = Math.PI*2/this.nStars;

    for(var i=0; i<this.nStars; i++){
        var s = new Star(); 

        var a = stepAngle*i;
        var h = 850 + Math.random()*200;

        s.mesh.position.y = Math.sin(a)*h;
        s.mesh.position.x = Math.cos(a)*h;

        s.mesh.rotation.z = a + Math.PI/2;

        s.mesh.position.z = -500-Math.random()*400;

        var size = 1+Math.random()*2;
        s.mesh.scale.set(size,size,size);

        this.mesh.add(s.mesh);
    }
}

var space;

function createSpace(){
    space = new Space();
    space.mesh.position.y = -600;
    scene.add(space.mesh);
}

//------------------Fire-----------------------
var Fire = function(){
    this.mesh = new THREE.Object3D();
    // this.mesh.name = "fire"
    this.angleFire = 0;

    var fireelementGeom = new THREE.BoxGeometry(1,80,1);
    var fireelementMat = new THREE.MeshLambertMaterial({color: Colors.brown});
    var fireelement = new THREE.Mesh(fireelementGeom,fireelementMat);
    fireelement.geometry.applyMatrix(new THREE.Matrix4().makeTranslation(0,2,0));

    var fire = new THREE.Object3D();

    this.firepit = new THREE.Object3D();

    for (var i=0; i<50; i++){
        var f = fireelement.clone();
        var col = i%3;
		var row = Math.floor(i/3);
		var startPosZ = 0;
		var startPosX = 0;
		f.position.set(startPosX + row*1, 0, startPosZ + col*1);
        this.firepit.add(f);
    }
    fire.add(this.firepit);
    this.mesh.add(fire);
}

Fire.prototype.updateFire = function(){
    var fire = this.firepit.children;
  
    var l = fire.length;
    for (var i=0; i<l; i++){
      var f = fire[i];
      f.scale.y = .75 + Math.cos(this.angleFire+i/3)*.25;
    }
    this.angleFire += 0.16;
  }

//-------------------SpaceShip-------------------------

var SpaceShip = function() {
    this.mesh = new THREE.Object3D();

    // Body
    var geomBody = new THREE.CylinderGeometry(30,30,50,10);
    var matBody = new THREE.MeshPhongMaterial({color:Colors.white, shading: THREE.FlatShading});
    var body = new THREE.Mesh(geomBody, matBody);
    body.rotation.z = -Math.PI/2;
    body.castShadow = true;
    body.receiveShadow = true;
    this.mesh.add(body);

    // Window - have to change more
    var windowGeom = new THREE.CylinderGeometry(15,15,20,50);
	var windowMat = new THREE.MeshPhongMaterial({
        color: Colors.red,
        shading: THREE.FlatShading // Reflective highlight
    });
    var window = new THREE.Mesh(windowGeom,windowMat);
	window.position.set(0,3,30);
    window.rotation.x = Math.PI/2;
    
    this.mesh.add(window);

    // inner window
    var innerwindowGeom = new THREE.SphereGeometry(16,32,5);
	var innerwindowMat = new THREE.MeshPhongMaterial({
        color: Colors.blue,              // Adjust for glass-like visibility
        shininess: 100,            // Increase shininess for a reflective look
        specular: 0xaaaaaa// Reflective highlight
    });
    var innerwindow = new THREE.Mesh(innerwindowGeom,innerwindowMat);
	innerwindow.position.set(0,3,30);
    this.mesh.add(innerwindow);

    // Wings
    var geomSideWing = new THREE.BoxGeometry(30,20,5,1,1,1);
    var matSideWing = new THREE.MeshPhongMaterial({color:Colors.red, shading:THREE.FlatShading});
    var sideWing = new THREE.Mesh(geomSideWing, matSideWing);

    geomSideWing.vertices[5].x += -10; 
    geomSideWing.vertices[1].x += -10; 
    geomSideWing.vertices[0].x += -10; 
    geomSideWing.vertices[4].x += -10; 

    sideWing.position.set(-7,30,0);
    //sideWing.rotation.z = Math.PI /2;
    sideWing.castShadow = true;
    sideWing.receiveShadow = true;
    this.mesh.add(sideWing);

    var geomSideWing1 = new THREE.BoxGeometry(30,20,5,1,1,1);
    var matSideWing1 = new THREE.MeshPhongMaterial({color:Colors.red, shading:THREE.FlatShading});
    var sideWing1 = new THREE.Mesh(geomSideWing1, matSideWing1);

    geomSideWing1.vertices[5].x += -10; 
    geomSideWing1.vertices[1].x += -10; 
    geomSideWing1.vertices[0].x += -10; 
    geomSideWing1.vertices[4].x += -10; 

    sideWing1.position.set(-15,-30,0);
    sideWing1.rotation.y = Math.PI ;
    sideWing1.castShadow = true;
    sideWing1.receiveShadow = true;
    this.mesh.add(sideWing1);

    // Front
    var fronGeom = new THREE.ConeGeometry(30, 40, 10);
    var fronMat = new THREE.MeshPhongMaterial({ color: Colors.red, shading: THREE.FlatShading});
    var front = new THREE.Mesh(fronGeom, fronMat);
    front.position.set(45,0,0);
    front.rotation.z = -Math.PI / 2;
    front.castShadow = true;
    front.receiveShadow = true;
    this.mesh.add(front);

    // Booster
    var geombooster1 = new THREE.CylinderGeometry(30,15,7,10);
    var matbooster1 = new THREE.MeshPhongMaterial({color:Colors.blue, shading: THREE.FlatShading});
    var booster1 = new THREE.Mesh(geombooster1, matbooster1);
    booster1.rotation.z = -Math.PI/2;
    booster1.position.set(-30,0,0);
    booster1.castShadow = true;
    booster1.receiveShadow = true;
    this.mesh.add(booster1);

    var geombooster2 = new THREE.CylinderGeometry(15,20,10,10);
    var matbooster2 = new THREE.MeshPhongMaterial({color:Colors.blue, shading: THREE.FlatShading});
    var booster2 = new THREE.Mesh(geombooster2, matbooster2);
    booster2.rotation.z = -Math.PI/2;
    booster2.position.set(-37,0,0);
    booster2.castShadow = true;
    booster2.receiveShadow = true;
    this.mesh.add(booster2);

    this.fire = new Fire();
    this.fire.mesh.position.set(-40,-5,0);
    this.fire.mesh.rotation.z = Math.PI/2;
    this.mesh.add(this.fire.mesh);

    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
}

var spaceship;
function createSpaceship(){
    spaceship = new SpaceShip();
    spaceship.mesh.scale.set(.25,.25,.25);
    spaceship.mesh.position.y = 100;
    scene.add(spaceship.mesh);
}

//--------------Mouse move function---------------------

var mousePos = {x:0, y:0};
function handleMouseMove(event) {
    var tx = -1 + (event.clientX / WIDTH)*2;
    var ty = 1 - (event.clientY / HEIGHT)*2;
    mousePos = {x:tx, y:ty};
  }

function updateShip(){
    var targetX = normalize(mousePos.x,-.75,.75,-100, 100);
	var targetY = normalize(mousePos.y,-.75,.75,25, 175);

    // spaceship.mesh.position.y = targetY;
    // spaceship.mesh.position.x = targetX;
    spaceship.mesh.position.y += (targetY-spaceship.mesh.position.y)*0.1;
    //spaceship.mesh.position.x += (targetX-spaceship.mesh.position.x)*0.1;

	// Rotate the plane proportionally to the remaining distance
	spaceship.mesh.rotation.z = (targetY-spaceship.mesh.position.y)*0.0128;
	spaceship.mesh.rotation.x = (spaceship.mesh.position.y-targetY)*0.0064;
    
    //spaceship.propeller
}

function normalize(v, vmin, vmax, tmin, tmax) {
    var nv = Math.max(Math.min(v, vmax), vmin);
    var dv = vmax - vmin;
    var pc = (nv - vmin) / dv;
    var dt = tmax - tmin;
    return tmin + (pc * dt);
}

//------------------Spacebar function-----------------

var lasers = []; // Store active lasers

document.addEventListener('keydown', handleKeyDown, false);

function handleKeyDown(event) {
    if (event.code === 'Space') {
        shootLasers();
    }
}

function createLaser(position, offsetX) {
    var laserGeometry = new THREE.CylinderGeometry(0.5, 0.5, 20, 32);
    var laserMaterial = new THREE.MeshPhongMaterial({ color: Colors.white });
    var laser = new THREE.Mesh(laserGeometry, laserMaterial);

    laser.rotation.z = Math.PI / 2; // Align cylinder along the X-axis
    laser.position.set(
        position.x + offsetX,
        position.y,
        position.z
    );

    laser.castShadow = true;
    laser.receiveShadow = true;
    scene.add(laser);
    return laser;
}

function shootLasers() {
    var laser1 = createLaser(spaceship.mesh.position, 50); // Right laser
    var laser2 = createLaser(spaceship.mesh.position, -10); // Left laser

    // Store the lasers to animate them later
    lasers.push(laser1, laser2);
}

function updateLasers() {
    for (var i = lasers.length - 1; i >= 0; i--) {
        var laser = lasers[i];
        laser.position.x += 10; // Move laser forward along X-axis

        // Remove lasers that are out of bounds
        if (laser.position.x > 500) {
            scene.remove(laser);
            lasers.splice(i, 1); // Remove from array
        }
    }
}


function updateCameraFov(){
	camera.fov = normalize(mousePos.x,-1,1,40, 80);
	camera.updateProjectionMatrix();
  }

renderer.render(scene, camera);

function loop(){
    moon.moveCraters();
    updateLasers();
    space.mesh.rotation.z += 0.001;
    spaceship.fire.updateFire();

    updateShip();
    updateCameraFov();
    renderer.render(scene, camera);

    requestAnimationFrame(loop);
}