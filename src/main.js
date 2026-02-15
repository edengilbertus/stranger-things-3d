import './style.css';
import * as THREE from 'three';
import gsap from 'gsap';

// ============================================
// STRANGER THINGS THREE.JS EXPERIENCE
// ============================================

class StrangerThingsExperience {
  constructor() {
    this.container = document.getElementById('app');
    this.scrollProgress = 0;
    this.targetScrollProgress = 0;
    this.isUpsideDown = false;
    this.photos = [];
    this.particles = [];
    this.mouseX = 0;
    this.mouseY = 0;
    
    this.init();
  }

  init() {
    this.createLoadingScreen();
    this.createScene();
    this.createCamera();
    this.createRenderer();
    this.createLights();
    this.createParticles();
    this.createPhotos();
    this.createUI();
    this.addEventListeners();
    
    // Start animation and hide loading
    setTimeout(() => {
      this.hideLoadingScreen();
    }, 800);
    
    this.animate();
  }

  createLoadingScreen() {
    this.loadingScreen = document.createElement('div');
    this.loadingScreen.className = 'loading-screen';
    this.loadingScreen.innerHTML = `
      <div class="loading-text">STRANGER THINGS</div>
      <div class="loading-bar">
        <div class="loading-progress" id="loadingProgress"></div>
      </div>
    `;
    this.container.appendChild(this.loadingScreen);
    
    // Animate loading bar
    gsap.to('#loadingProgress', {
      width: '100%',
      duration: 0.6,
      ease: 'power2.out'
    });
  }

  hideLoadingScreen() {
    this.loadingScreen.classList.add('hidden');
  }

  createScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0000);
    this.scene.fog = new THREE.FogExp2(0x0a0000, 0.012);
  }

  createCamera() {
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.z = 30;
  }

  createRenderer() {
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true 
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.domElement.id = 'three-canvas';
    this.container.appendChild(this.renderer.domElement);
  }

  createLights() {
    // Ambient light
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(this.ambientLight);

    // Red point light (Stranger Things vibe)
    this.redLight = new THREE.PointLight(0xff0000, 3, 100);
    this.redLight.position.set(20, 20, 30);
    this.scene.add(this.redLight);

    // Blue point light (Upside Down vibe)
    this.blueLight = new THREE.PointLight(0x0066ff, 0, 100);
    this.blueLight.position.set(-20, -20, 30);
    this.scene.add(this.blueLight);

    // Flickering red light
    this.flickerLight = new THREE.PointLight(0xff3333, 1.5, 60);
    this.flickerLight.position.set(0, 0, 35);
    this.scene.add(this.flickerLight);
  }

  createParticles() {
    // Create floating particles (ash/spores for Upside Down)
    const particleCount = 800;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
      
      velocities.push({
        x: (Math.random() - 0.5) * 0.03,
        y: Math.random() * 0.03 + 0.01,
        z: (Math.random() - 0.5) * 0.02
      });
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      size: 0.2,
      color: 0xff4444,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending
    });

    this.particleSystem = new THREE.Points(geometry, material);
    this.particleSystem.userData.velocities = velocities;
    this.scene.add(this.particleSystem);
  }

  createPhotos() {
    // Real Stranger Things images
    const imageUrls = [
      '/images/st-1.jpg',
      '/images/st-2.jpg',
      '/images/st-3.jpg',
      '/images/st-4.jpg',
      '/images/st-5.jpg',
      '/images/st-6.jpg',
      '/images/st-7.jpg',
      '/images/st-8.jpg',
    ];
    
    const textureLoader = new THREE.TextureLoader();
    
    imageUrls.forEach((url, index) => {
      textureLoader.load(url, (texture) => {
        // Calculate aspect ratio
        const aspectRatio = texture.image.width / texture.image.height;
        const height = 7;
        const width = height * aspectRatio;
        
        const geometry = new THREE.PlaneGeometry(width, height);
        
        const material = new THREE.MeshStandardMaterial({
          map: texture,
          transparent: true,
          opacity: 0.95,
          side: THREE.DoubleSide,
          emissive: new THREE.Color(0x220000),
          emissiveIntensity: 0.2
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        
        // Position photos in a scattered Instagram-like grid
        const gridCols = 3;
        const col = index % gridCols;
        const row = Math.floor(index / gridCols);
        
        mesh.position.x = (col - 1) * 9 + (Math.random() - 0.5) * 2;
        mesh.position.y = (1 - row) * 8 + (Math.random() - 0.5) * 2;
        mesh.position.z = (Math.random() - 0.5) * 6 - 5;
        
        // Random rotation
        mesh.rotation.x = (Math.random() - 0.5) * 0.12;
        mesh.rotation.y = (Math.random() - 0.5) * 0.2;
        mesh.rotation.z = (Math.random() - 0.5) * 0.06;
        
        // Store original position for animation
        mesh.userData = {
          originalPosition: mesh.position.clone(),
          originalRotation: mesh.rotation.clone(),
          floatOffset: Math.random() * Math.PI * 2,
          floatSpeed: 0.4 + Math.random() * 0.4,
          floatAmplitude: 0.25 + Math.random() * 0.25
        };
        
        this.photos.push(mesh);
        this.scene.add(mesh);
        
        // Initial animation - photos fly in
        mesh.scale.set(0, 0, 0);
        gsap.to(mesh.scale, {
          x: 1,
          y: 1,
          z: 1,
          duration: 0.8,
          delay: 0.8 + index * 0.12,
          ease: 'back.out(1.4)'
        });
      });
    });
  }

  createUI() {
    // Vignette
    const vignette = document.createElement('div');
    vignette.className = 'vignette';
    this.container.appendChild(vignette);

    // UI Overlay
    this.uiOverlay = document.createElement('div');
    this.uiOverlay.className = 'ui-overlay';
    this.uiOverlay.innerHTML = `
      <div class="title-container" id="titleContainer">
        <h1 class="main-title" id="mainTitle">
          <span class="title-line">STRANGER</span>
          <span class="title-line">THINGS</span>
        </h1>
        <p class="subtitle" id="subtitle">HAWKINS, INDIANA - 1983</p>
      </div>
      <div class="scroll-indicator" id="scrollIndicator">
        <span>SCROLL TO ENTER THE UPSIDE DOWN</span>
        <div class="scroll-arrow"></div>
      </div>
    `;
    this.container.appendChild(this.uiOverlay);

    // Progress dots
    const progressIndicator = document.createElement('div');
    progressIndicator.className = 'progress-indicator';
    progressIndicator.innerHTML = `
      <div class="progress-dot active" data-section="0"></div>
      <div class="progress-dot" data-section="1"></div>
    `;
    this.container.appendChild(progressIndicator);
    this.progressDots = progressIndicator.querySelectorAll('.progress-dot');

    // Zone label
    this.zoneLabel = document.createElement('div');
    this.zoneLabel.className = 'zone-label';
    this.zoneLabel.textContent = 'RIGHT SIDE UP';
    this.container.appendChild(this.zoneLabel);

    // Instructions
    const instructions = document.createElement('div');
    instructions.className = 'instructions';
    instructions.textContent = 'SCROLL OR USE ARROW KEYS TO TRANSITION';
    this.container.appendChild(instructions);
  }

  addEventListeners() {
    // Scroll event - capture on document for better response
    document.addEventListener('wheel', (e) => this.onScroll(e), { passive: false });
    
    // Mouse move
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));
    
    // Resize
    window.addEventListener('resize', () => this.onResize());
    
    // Keyboard controls (Arrow Up/Down, Page Up/Down)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        this.targetScrollProgress += 0.1;
        this.targetScrollProgress = Math.min(1, this.targetScrollProgress);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        this.targetScrollProgress -= 0.1;
        this.targetScrollProgress = Math.max(0, this.targetScrollProgress);
      }
    });
    
    // Touch events for mobile
    let touchStartY = 0;
    window.addEventListener('touchstart', (e) => {
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    
    window.addEventListener('touchmove', (e) => {
      const touchY = e.touches[0].clientY;
      const delta = touchStartY - touchY;
      this.targetScrollProgress += delta * 0.005;
      this.targetScrollProgress = Math.max(0, Math.min(1, this.targetScrollProgress));
      touchStartY = touchY;
    }, { passive: true });
  }

  onScroll(e) {
    e.preventDefault();
    // High sensitivity scroll
    const delta = e.deltaY || e.detail || e.wheelDelta;
    this.targetScrollProgress += delta * 0.003;
    this.targetScrollProgress = Math.max(0, Math.min(1, this.targetScrollProgress));
  }

  onMouseMove(e) {
    this.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  updateTransition() {
    // Smooth scroll progress
    this.scrollProgress += (this.targetScrollProgress - this.scrollProgress) * 0.06;
    
    const wasUpsideDown = this.isUpsideDown;
    this.isUpsideDown = this.scrollProgress > 0.5;
    
    // Update UI on transition
    if (wasUpsideDown !== this.isUpsideDown) {
      this.onZoneChange();
    }
    
    // Camera rotation for upside down effect
    this.camera.rotation.z = this.scrollProgress * Math.PI;
    
    // Move camera back during transition
    const transitionCurve = Math.sin(this.scrollProgress * Math.PI);
    this.camera.position.z = 30 + transitionCurve * 15;
    
    // Color transition
    const redIntensity = 1 - this.scrollProgress;
    const blueIntensity = this.scrollProgress;
    
    this.redLight.intensity = redIntensity * 3;
    this.blueLight.intensity = blueIntensity * 4;
    
    // Fog and background color transition
    const fogColor = new THREE.Color();
    fogColor.lerpColors(new THREE.Color(0x0a0000), new THREE.Color(0x000a14), this.scrollProgress);
    this.scene.fog.color = fogColor;
    this.scene.background = fogColor;
    
    // Particle color transition
    const particleColor = new THREE.Color();
    particleColor.lerpColors(new THREE.Color(0xff4444), new THREE.Color(0x4488ff), this.scrollProgress);
    this.particleSystem.material.color = particleColor;
    
    // Update progress dots
    this.progressDots.forEach((dot, i) => {
      dot.classList.remove('active', 'upside');
      if (i === 0 && !this.isUpsideDown) {
        dot.classList.add('active');
      } else if (i === 1 && this.isUpsideDown) {
        dot.classList.add('active', 'upside');
      }
    });
  }

  onZoneChange() {
    const title = document.getElementById('mainTitle');
    const subtitle = document.getElementById('subtitle');
    const scrollIndicator = document.getElementById('scrollIndicator');
    
    if (this.isUpsideDown) {
      title.innerHTML = '<span class="title-line">THE UPSIDE</span><span class="title-line">DOWN</span>';
      title.classList.add('upside-title');
      subtitle.textContent = 'DIMENSION X - 1983';
      subtitle.classList.add('upside-subtitle');
      scrollIndicator.querySelector('span').textContent = 'SCROLL TO ESCAPE';
      scrollIndicator.querySelector('.scroll-arrow').classList.add('up');
      this.zoneLabel.textContent = 'UPSIDE DOWN';
      this.zoneLabel.classList.add('upside');
    } else {
      title.innerHTML = '<span class="title-line">STRANGER</span><span class="title-line">THINGS</span>';
      title.classList.remove('upside-title');
      subtitle.textContent = 'HAWKINS, INDIANA - 1983';
      subtitle.classList.remove('upside-subtitle');
      scrollIndicator.querySelector('span').textContent = 'SCROLL TO ENTER THE UPSIDE DOWN';
      scrollIndicator.querySelector('.scroll-arrow').classList.remove('up');
      this.zoneLabel.textContent = 'RIGHT SIDE UP';
      this.zoneLabel.classList.remove('upside');
    }
  }

  updatePhotos(time) {
    this.photos.forEach((photo) => {
      const { floatOffset, floatSpeed, floatAmplitude, originalPosition, originalRotation } = photo.userData;
      
      // Floating animation
      photo.position.y = originalPosition.y + Math.sin(time * floatSpeed + floatOffset) * floatAmplitude;
      photo.position.x = originalPosition.x + Math.cos(time * floatSpeed * 0.7 + floatOffset) * floatAmplitude * 0.5;
      
      // Subtle rotation
      photo.rotation.x = originalRotation.x + Math.sin(time * 0.5 + floatOffset) * 0.04;
      photo.rotation.y = originalRotation.y + Math.cos(time * 0.3 + floatOffset) * 0.04;
      
      // Mouse parallax
      photo.position.x += this.mouseX * 0.8;
      photo.position.y += this.mouseY * 0.5;
      
      // Upside down distortion effect
      if (this.scrollProgress > 0.3) {
        const distortionAmount = (this.scrollProgress - 0.3) / 0.7;
        photo.material.opacity = 0.95 - distortionAmount * 0.25;
        photo.material.emissive.setHex(
          this.isUpsideDown ? 0x001122 : 0x220000
        );
        
        // Add chaos in the upside down
        photo.position.x += Math.sin(time * 2.5 + floatOffset) * distortionAmount * 0.4;
        photo.position.z = originalPosition.z + Math.cos(time * 1.5 + floatOffset) * distortionAmount * 2;
      } else {
        photo.material.opacity = 0.95;
        photo.material.emissive.setHex(0x220000);
      }
    });
  }

  updateParticles(time) {
    const positions = this.particleSystem.geometry.attributes.position.array;
    const velocities = this.particleSystem.userData.velocities;
    
    for (let i = 0; i < positions.length / 3; i++) {
      // Update position
      positions[i * 3] += velocities[i].x;
      positions[i * 3 + 1] += this.isUpsideDown ? -velocities[i].y : velocities[i].y;
      positions[i * 3 + 2] += velocities[i].z;
      
      // Reset particles that go too far
      if (positions[i * 3 + 1] > 50) positions[i * 3 + 1] = -50;
      if (positions[i * 3 + 1] < -50) positions[i * 3 + 1] = 50;
      if (Math.abs(positions[i * 3]) > 50) positions[i * 3] *= -1;
    }
    
    this.particleSystem.geometry.attributes.position.needsUpdate = true;
    
    // Rotate particle system slightly
    this.particleSystem.rotation.y = time * 0.015;
  }

  updateFlickerLight(time) {
    // Random flickering effect
    if (Math.random() > 0.96) {
      this.flickerLight.intensity = Math.random() * 3;
    } else {
      this.flickerLight.intensity = 1.2 + Math.sin(time * 8) * 0.3;
    }
    
    // Change flicker light color based on zone
    if (this.isUpsideDown) {
      this.flickerLight.color.setHex(0x4488ff);
    } else {
      this.flickerLight.color.setHex(0xff3333);
    }
  }

  animate() {
    const time = performance.now() * 0.001;
    
    this.updateTransition();
    this.updatePhotos(time);
    this.updateParticles(time);
    this.updateFlickerLight(time);
    
    // Camera subtle movement following mouse
    this.camera.position.x += (this.mouseX * 2 - this.camera.position.x) * 0.03;
    this.camera.position.y += (this.mouseY * 1.5 - this.camera.position.y) * 0.03;
    
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(() => this.animate());
  }
}

// Initialize the experience
new StrangerThingsExperience();
