import{a as Jr}from"./chunk-76JC7EWI.js";import{a as Rr}from"./chunk-66YI4ZCE.js";import{a as hs,b as ds,c as ms,e as vs}from"./chunk-QFJDWQMK.js";import{a as Do}from"./chunk-4CI7YULG.js";import"./chunk-4C5RVMER.js";import{a as us,b as fs}from"./chunk-UHDMM4V2.js";import{a as Qr,b as ns,c as Ht,d as ss,e as is,f as ls,h as Zr,i as cs}from"./chunk-WLWJNQFC.js";import"./chunk-FCTCDFK5.js";import{m as ps}from"./chunk-IPFIGNCI.js";import"./chunk-VC46IEJQ.js";import{Clock as $i,HalfFloatType as el,NoBlending as tl,Vector2 as bs,WebGLRenderTarget as ol}from"three";var Ra={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};import{ShaderMaterial as xs,UniformsUtils as Ei}from"three";import{BufferGeometry as Zi,Float32BufferAttribute as gs,OrthographicCamera as Ji,Mesh as Ri}from"three";var Qt=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},_i=new Ji(-1,1,1,-1,0,1),_r=class extends Zi{constructor(){super(),this.setAttribute("position",new gs([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new gs([0,2,0,0,2,0],2))}},Hi=new _r,Et=class{constructor(t){this._mesh=new Ri(Hi,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,_i)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var $o=class extends Qt{constructor(t,r){super(),this.textureID=r!==void 0?r:"tDiffuse",t instanceof xs?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Ei.clone(t.uniforms),this.material=new xs({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new Et(this.material)}render(t,r,s){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=s.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(r),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var wa=class extends Qt{constructor(t,r){super(),this.scene=t,this.camera=r,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,r,s){let a=t.getContext(),c=t.state;c.buffers.color.setMask(!1),c.buffers.depth.setMask(!1),c.buffers.color.setLocked(!0),c.buffers.depth.setLocked(!0);let C,x;this.inverse?(C=0,x=1):(C=1,x=0),c.buffers.stencil.setTest(!0),c.buffers.stencil.setOp(a.REPLACE,a.REPLACE,a.REPLACE),c.buffers.stencil.setFunc(a.ALWAYS,C,4294967295),c.buffers.stencil.setClear(x),c.buffers.stencil.setLocked(!0),t.setRenderTarget(s),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(r),this.clear&&t.clear(),t.render(this.scene,this.camera),c.buffers.color.setLocked(!1),c.buffers.depth.setLocked(!1),c.buffers.color.setMask(!0),c.buffers.depth.setMask(!0),c.buffers.stencil.setLocked(!1),c.buffers.stencil.setFunc(a.EQUAL,1,4294967295),c.buffers.stencil.setOp(a.KEEP,a.KEEP,a.KEEP),c.buffers.stencil.setLocked(!0)}},_a=class extends Qt{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var Ha=class{constructor(t,r){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),r===void 0){let s=t.getSize(new bs);this._width=s.width,this._height=s.height,r=new ol(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:el}),r.texture.name="EffectComposer.rt1"}else this._width=r.width,this._height=r.height;this.renderTarget1=r,this.renderTarget2=r.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new $o(Ra),this.copyPass.material.blending=tl,this.clock=new $i}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,r){this.passes.splice(r,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let r=this.passes.indexOf(t);r!==-1&&this.passes.splice(r,1)}isLastEnabledPass(t){for(let r=t+1;r<this.passes.length;r++)if(this.passes[r].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());let r=this.renderer.getRenderTarget(),s=!1;for(let a=0,c=this.passes.length;a<c;a++){let C=this.passes[a];if(C.enabled!==!1){if(C.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(a),C.render(this.renderer,this.writeBuffer,this.readBuffer,t,s),C.needsSwap){if(s){let x=this.renderer.getContext(),L=this.renderer.state.buffers.stencil;L.setFunc(x.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),L.setFunc(x.EQUAL,1,4294967295)}this.swapBuffers()}wa!==void 0&&(C instanceof wa?s=!0:C instanceof _a&&(s=!1))}}this.renderer.setRenderTarget(r)}reset(t){if(t===void 0){let r=this.renderer.getSize(new bs);this._pixelRatio=this.renderer.getPixelRatio(),this._width=r.width,this._height=r.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,r){this._width=t,this._height=r;let s=this._width*this._pixelRatio,a=this._height*this._pixelRatio;this.renderTarget1.setSize(s,a),this.renderTarget2.setSize(s,a);for(let c=0;c<this.passes.length;c++)this.passes[c].setSize(s,a)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};import{AdditiveBlending as rl,Color as ys,HalfFloatType as Hr,MeshBasicMaterial as nl,ShaderMaterial as Ea,UniformsUtils as Ms,Vector2 as zo,Vector3 as ya,WebGLRenderTarget as Er}from"three";import{Color as al}from"three";var ws={name:"LuminosityHighPassShader",shaderID:"luminosityHighPass",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new al(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			vec3 luma = vec3( 0.299, 0.587, 0.114 );

			float v = dot( texel.xyz, luma );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var ea=class e extends Qt{constructor(t,r,s,a){super(),this.strength=r!==void 0?r:1,this.radius=s,this.threshold=a,this.resolution=t!==void 0?new zo(t.x,t.y):new zo(256,256),this.clearColor=new ys(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let c=Math.round(this.resolution.x/2),C=Math.round(this.resolution.y/2);this.renderTargetBright=new Er(c,C,{type:Hr}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let O=0;O<this.nMips;O++){let p=new Er(c,C,{type:Hr});p.texture.name="UnrealBloomPass.h"+O,p.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(p);let h=new Er(c,C,{type:Hr});h.texture.name="UnrealBloomPass.v"+O,h.texture.generateMipmaps=!1,this.renderTargetsVertical.push(h),c=Math.round(c/2),C=Math.round(C/2)}let x=ws;this.highPassUniforms=Ms.clone(x.uniforms),this.highPassUniforms.luminosityThreshold.value=a,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Ea({uniforms:this.highPassUniforms,vertexShader:x.vertexShader,fragmentShader:x.fragmentShader}),this.separableBlurMaterials=[];let L=[3,5,7,9,11];c=Math.round(this.resolution.x/2),C=Math.round(this.resolution.y/2);for(let O=0;O<this.nMips;O++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(L[O])),this.separableBlurMaterials[O].uniforms.invSize.value=new zo(1/c,1/C),c=Math.round(c/2),C=Math.round(C/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=r,this.compositeMaterial.uniforms.bloomRadius.value=.1;let v=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=v,this.bloomTintColors=[new ya(1,1,1),new ya(1,1,1),new ya(1,1,1),new ya(1,1,1),new ya(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;let N=Ra;this.copyUniforms=Ms.clone(N.uniforms),this.blendMaterial=new Ea({uniforms:this.copyUniforms,vertexShader:N.vertexShader,fragmentShader:N.fragmentShader,blending:rl,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new ys,this.oldClearAlpha=1,this.basic=new nl,this.fsQuad=new Et(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,r){let s=Math.round(t/2),a=Math.round(r/2);this.renderTargetBright.setSize(s,a);for(let c=0;c<this.nMips;c++)this.renderTargetsHorizontal[c].setSize(s,a),this.renderTargetsVertical[c].setSize(s,a),this.separableBlurMaterials[c].uniforms.invSize.value=new zo(1/s,1/a),s=Math.round(s/2),a=Math.round(a/2)}render(t,r,s,a,c){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();let C=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),c&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=s.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=s.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let x=this.renderTargetBright;for(let L=0;L<this.nMips;L++)this.fsQuad.material=this.separableBlurMaterials[L],this.separableBlurMaterials[L].uniforms.colorTexture.value=x.texture,this.separableBlurMaterials[L].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[L]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[L].uniforms.colorTexture.value=this.renderTargetsHorizontal[L].texture,this.separableBlurMaterials[L].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[L]),t.clear(),this.fsQuad.render(t),x=this.renderTargetsVertical[L];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,c&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(s),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=C}getSeperableBlurMaterial(t){let r=[];for(let s=0;s<t;s++)r.push(.39894*Math.exp(-.5*s*s/(t*t))/t);return new Ea({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new zo(.5,.5)},direction:{value:new zo(.5,.5)},gaussianCoefficients:{value:r}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(t){return new Ea({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}};ea.BlurDirectionX=new zo(1,0);ea.BlurDirectionY=new zo(0,1);import{Color as sl,HalfFloatType as il,MeshDepthMaterial as ll,NearestFilter as Ss,NoBlending as cl,RGBADepthPacking as ul,ShaderMaterial as fl,UniformsUtils as hl,WebGLRenderTarget as dl}from"three";var $a={name:"BokehShader",defines:{DEPTH_PACKING:1,PERSPECTIVE_CAMERA:1},uniforms:{tColor:{value:null},tDepth:{value:null},focus:{value:1},aspect:{value:1},aperture:{value:.025},maxblur:{value:.01},nearClip:{value:1},farClip:{value:1e3}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		#include <common>

		varying vec2 vUv;

		uniform sampler2D tColor;
		uniform sampler2D tDepth;

		uniform float maxblur; // max blur amount
		uniform float aperture; // aperture - bigger values for shallower depth of field

		uniform float nearClip;
		uniform float farClip;

		uniform float focus;
		uniform float aspect;

		#include <packing>

		float getDepth( const in vec2 screenPosition ) {
			#if DEPTH_PACKING == 1
			return unpackRGBAToDepth( texture2D( tDepth, screenPosition ) );
			#else
			return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		float getViewZ( const in float depth ) {
			#if PERSPECTIVE_CAMERA == 1
			return perspectiveDepthToViewZ( depth, nearClip, farClip );
			#else
			return orthographicDepthToViewZ( depth, nearClip, farClip );
			#endif
		}


		void main() {

			vec2 aspectcorrect = vec2( 1.0, aspect );

			float viewZ = getViewZ( getDepth( vUv ) );

			float factor = ( focus + viewZ ); // viewZ is <= 0, so this is a difference equation

			vec2 dofblur = vec2 ( clamp( factor * aperture, -maxblur, maxblur ) );

			vec2 dofblur9 = dofblur * 0.9;
			vec2 dofblur7 = dofblur * 0.7;
			vec2 dofblur4 = dofblur * 0.4;

			vec4 col = vec4( 0.0 );

			col += texture2D( tColor, vUv.xy );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15,  0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37,  0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.40,  0.0  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37, -0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15, -0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15,  0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37,  0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37, -0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15, -0.37 ) * aspectcorrect ) * dofblur );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.15,  0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37,  0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37, -0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15, -0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15,  0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37,  0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37, -0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15, -0.37 ) * aspectcorrect ) * dofblur9 );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.40,  0.0  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur7 );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.4,   0.0  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur4 );

			gl_FragColor = col / 41.0;
			gl_FragColor.a = 1.0;

		}`};var er=class extends Qt{constructor(t,r,s){super(),this.scene=t,this.camera=r;let a=s.focus!==void 0?s.focus:1,c=s.aperture!==void 0?s.aperture:.025,C=s.maxblur!==void 0?s.maxblur:1;this.renderTargetDepth=new dl(1,1,{minFilter:Ss,magFilter:Ss,type:il}),this.renderTargetDepth.texture.name="BokehPass.depth",this.materialDepth=new ll,this.materialDepth.depthPacking=ul,this.materialDepth.blending=cl;let x=$a,L=hl.clone(x.uniforms);L.tDepth.value=this.renderTargetDepth.texture,L.focus.value=a,L.aspect.value=r.aspect,L.aperture.value=c,L.maxblur.value=C,L.nearClip.value=r.near,L.farClip.value=r.far,this.materialBokeh=new fl({defines:Object.assign({},x.defines),uniforms:L,vertexShader:x.vertexShader,fragmentShader:x.fragmentShader}),this.uniforms=L,this.fsQuad=new Et(this.materialBokeh),this._oldClearColor=new sl}render(t,r,s){this.scene.overrideMaterial=this.materialDepth,t.getClearColor(this._oldClearColor);let a=t.getClearAlpha(),c=t.autoClear;t.autoClear=!1,t.setClearColor(16777215),t.setClearAlpha(1),t.setRenderTarget(this.renderTargetDepth),t.clear(),t.render(this.scene,this.camera),this.uniforms.tColor.value=s.texture,this.uniforms.nearClip.value=this.camera.near,this.uniforms.farClip.value=this.camera.far,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(r),t.clear(),this.fsQuad.render(t)),this.scene.overrideMaterial=null,t.setClearColor(this._oldClearColor),t.setClearAlpha(a),t.autoClear=c}setSize(t,r){this.materialBokeh.uniforms.aspect.value=t/r,this.renderTargetDepth.setSize(t,r)}dispose(){this.renderTargetDepth.dispose(),this.materialDepth.dispose(),this.materialBokeh.dispose(),this.fsQuad.dispose()}};import{HalfFloatType as As,LinearFilter as ml,NearestFilter as Cs,ShaderMaterial as en,Texture as Ds,UniformsUtils as tn,WebGLRenderTarget as zs}from"three";import{Vector2 as $r}from"three";var Ma={name:"SMAAEdgesShader",defines:{SMAA_THRESHOLD:"0.1"},uniforms:{tDiffuse:{value:null},resolution:{value:new $r(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];

		void SMAAEdgeDetectionVS( vec2 texcoord ) {
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -1.0, 0.0, 0.0,  1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4(  1.0, 0.0, 0.0, -1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 2 ] = texcoord.xyxy + resolution.xyxy * vec4( -2.0, 0.0, 0.0,  2.0 ); // WebGL port note: Changed sign in W component
		}

		void main() {

			vUv = uv;

			SMAAEdgeDetectionVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];

		vec4 SMAAColorEdgeDetectionPS( vec2 texcoord, vec4 offset[3], sampler2D colorTex ) {
			vec2 threshold = vec2( SMAA_THRESHOLD, SMAA_THRESHOLD );

			// Calculate color deltas:
			vec4 delta;
			vec3 C = texture2D( colorTex, texcoord ).rgb;

			vec3 Cleft = texture2D( colorTex, offset[0].xy ).rgb;
			vec3 t = abs( C - Cleft );
			delta.x = max( max( t.r, t.g ), t.b );

			vec3 Ctop = texture2D( colorTex, offset[0].zw ).rgb;
			t = abs( C - Ctop );
			delta.y = max( max( t.r, t.g ), t.b );

			// We do the usual threshold:
			vec2 edges = step( threshold, delta.xy );

			// Then discard if there is no edge:
			if ( dot( edges, vec2( 1.0, 1.0 ) ) == 0.0 )
				discard;

			// Calculate right and bottom deltas:
			vec3 Cright = texture2D( colorTex, offset[1].xy ).rgb;
			t = abs( C - Cright );
			delta.z = max( max( t.r, t.g ), t.b );

			vec3 Cbottom  = texture2D( colorTex, offset[1].zw ).rgb;
			t = abs( C - Cbottom );
			delta.w = max( max( t.r, t.g ), t.b );

			// Calculate the maximum delta in the direct neighborhood:
			float maxDelta = max( max( max( delta.x, delta.y ), delta.z ), delta.w );

			// Calculate left-left and top-top deltas:
			vec3 Cleftleft  = texture2D( colorTex, offset[2].xy ).rgb;
			t = abs( C - Cleftleft );
			delta.z = max( max( t.r, t.g ), t.b );

			vec3 Ctoptop = texture2D( colorTex, offset[2].zw ).rgb;
			t = abs( C - Ctoptop );
			delta.w = max( max( t.r, t.g ), t.b );

			// Calculate the final maximum delta:
			maxDelta = max( max( maxDelta, delta.z ), delta.w );

			// Local contrast adaptation in action:
			edges.xy *= step( 0.5 * maxDelta, delta.xy );

			return vec4( edges, 0.0, 0.0 );
		}

		void main() {

			gl_FragColor = SMAAColorEdgeDetectionPS( vUv, vOffset, tDiffuse );

		}`},Sa={name:"SMAAWeightsShader",defines:{SMAA_MAX_SEARCH_STEPS:"8",SMAA_AREATEX_MAX_DISTANCE:"16",SMAA_AREATEX_PIXEL_SIZE:"( 1.0 / vec2( 160.0, 560.0 ) )",SMAA_AREATEX_SUBTEX_SIZE:"( 1.0 / 7.0 )"},uniforms:{tDiffuse:{value:null},tArea:{value:null},tSearch:{value:null},resolution:{value:new $r(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];
		varying vec2 vPixcoord;

		void SMAABlendingWeightCalculationVS( vec2 texcoord ) {
			vPixcoord = texcoord / resolution;

			// We will use these offsets for the searches later on (see @PSEUDO_GATHER4):
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -0.25, 0.125, 1.25, 0.125 ); // WebGL port note: Changed sign in Y and W components
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4( -0.125, 0.25, -0.125, -1.25 ); // WebGL port note: Changed sign in Y and W components

			// And these for the searches, they indicate the ends of the loops:
			vOffset[ 2 ] = vec4( vOffset[ 0 ].xz, vOffset[ 1 ].yw ) + vec4( -2.0, 2.0, -2.0, 2.0 ) * resolution.xxyy * float( SMAA_MAX_SEARCH_STEPS );

		}

		void main() {

			vUv = uv;

			SMAABlendingWeightCalculationVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		#define SMAASampleLevelZeroOffset( tex, coord, offset ) texture2D( tex, coord + float( offset ) * resolution, 0.0 )

		uniform sampler2D tDiffuse;
		uniform sampler2D tArea;
		uniform sampler2D tSearch;
		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[3];
		varying vec2 vPixcoord;

		#if __VERSION__ == 100
		vec2 round( vec2 x ) {
			return sign( x ) * floor( abs( x ) + 0.5 );
		}
		#endif

		float SMAASearchLength( sampler2D searchTex, vec2 e, float bias, float scale ) {
			// Not required if searchTex accesses are set to point:
			// float2 SEARCH_TEX_PIXEL_SIZE = 1.0 / float2(66.0, 33.0);
			// e = float2(bias, 0.0) + 0.5 * SEARCH_TEX_PIXEL_SIZE +
			//     e * float2(scale, 1.0) * float2(64.0, 32.0) * SEARCH_TEX_PIXEL_SIZE;
			e.r = bias + e.r * scale;
			return 255.0 * texture2D( searchTex, e, 0.0 ).r;
		}

		float SMAASearchXLeft( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			/**
				* @PSEUDO_GATHER4
				* This texcoord has been offset by (-0.25, -0.125) in the vertex shader to
				* sample between edge, thus fetching four edges in a row.
				* Sampling with different offsets in each direction allows to disambiguate
				* which edges are active from the four fetched ones.
				*/
			vec2 e = vec2( 0.0, 1.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord -= vec2( 2.0, 0.0 ) * resolution;
				if ( ! ( texcoord.x > end && e.g > 0.8281 && e.r == 0.0 ) ) break;
			}

			// We correct the previous (-0.25, -0.125) offset we applied:
			texcoord.x += 0.25 * resolution.x;

			// The searches are bias by 1, so adjust the coords accordingly:
			texcoord.x += resolution.x;

			// Disambiguate the length added by the last step:
			texcoord.x += 2.0 * resolution.x; // Undo last step
			texcoord.x -= resolution.x * SMAASearchLength(searchTex, e, 0.0, 0.5);

			return texcoord.x;
		}

		float SMAASearchXRight( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 0.0, 1.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord += vec2( 2.0, 0.0 ) * resolution;
				if ( ! ( texcoord.x < end && e.g > 0.8281 && e.r == 0.0 ) ) break;
			}

			texcoord.x -= 0.25 * resolution.x;
			texcoord.x -= resolution.x;
			texcoord.x -= 2.0 * resolution.x;
			texcoord.x += resolution.x * SMAASearchLength( searchTex, e, 0.5, 0.5 );

			return texcoord.x;
		}

		float SMAASearchYUp( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 1.0, 0.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord += vec2( 0.0, 2.0 ) * resolution; // WebGL port note: Changed sign
				if ( ! ( texcoord.y > end && e.r > 0.8281 && e.g == 0.0 ) ) break;
			}

			texcoord.y -= 0.25 * resolution.y; // WebGL port note: Changed sign
			texcoord.y -= resolution.y; // WebGL port note: Changed sign
			texcoord.y -= 2.0 * resolution.y; // WebGL port note: Changed sign
			texcoord.y += resolution.y * SMAASearchLength( searchTex, e.gr, 0.0, 0.5 ); // WebGL port note: Changed sign

			return texcoord.y;
		}

		float SMAASearchYDown( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 1.0, 0.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord -= vec2( 0.0, 2.0 ) * resolution; // WebGL port note: Changed sign
				if ( ! ( texcoord.y < end && e.r > 0.8281 && e.g == 0.0 ) ) break;
			}

			texcoord.y += 0.25 * resolution.y; // WebGL port note: Changed sign
			texcoord.y += resolution.y; // WebGL port note: Changed sign
			texcoord.y += 2.0 * resolution.y; // WebGL port note: Changed sign
			texcoord.y -= resolution.y * SMAASearchLength( searchTex, e.gr, 0.5, 0.5 ); // WebGL port note: Changed sign

			return texcoord.y;
		}

		vec2 SMAAArea( sampler2D areaTex, vec2 dist, float e1, float e2, float offset ) {
			// Rounding prevents precision errors of bilinear filtering:
			vec2 texcoord = float( SMAA_AREATEX_MAX_DISTANCE ) * round( 4.0 * vec2( e1, e2 ) ) + dist;

			// We do a scale and bias for mapping to texel space:
			texcoord = SMAA_AREATEX_PIXEL_SIZE * texcoord + ( 0.5 * SMAA_AREATEX_PIXEL_SIZE );

			// Move to proper place, according to the subpixel offset:
			texcoord.y += SMAA_AREATEX_SUBTEX_SIZE * offset;

			return texture2D( areaTex, texcoord, 0.0 ).rg;
		}

		vec4 SMAABlendingWeightCalculationPS( vec2 texcoord, vec2 pixcoord, vec4 offset[ 3 ], sampler2D edgesTex, sampler2D areaTex, sampler2D searchTex, ivec4 subsampleIndices ) {
			vec4 weights = vec4( 0.0, 0.0, 0.0, 0.0 );

			vec2 e = texture2D( edgesTex, texcoord ).rg;

			if ( e.g > 0.0 ) { // Edge at north
				vec2 d;

				// Find the distance to the left:
				vec2 coords;
				coords.x = SMAASearchXLeft( edgesTex, searchTex, offset[ 0 ].xy, offset[ 2 ].x );
				coords.y = offset[ 1 ].y; // offset[1].y = texcoord.y - 0.25 * resolution.y (@CROSSING_OFFSET)
				d.x = coords.x;

				// Now fetch the left crossing edges, two at a time using bilinear
				// filtering. Sampling at -0.25 (see @CROSSING_OFFSET) enables to
				// discern what value each edge has:
				float e1 = texture2D( edgesTex, coords, 0.0 ).r;

				// Find the distance to the right:
				coords.x = SMAASearchXRight( edgesTex, searchTex, offset[ 0 ].zw, offset[ 2 ].y );
				d.y = coords.x;

				// We want the distances to be in pixel units (doing this here allow to
				// better interleave arithmetic and memory accesses):
				d = d / resolution.x - pixcoord.x;

				// SMAAArea below needs a sqrt, as the areas texture is compressed
				// quadratically:
				vec2 sqrt_d = sqrt( abs( d ) );

				// Fetch the right crossing edges:
				coords.y -= 1.0 * resolution.y; // WebGL port note: Added
				float e2 = SMAASampleLevelZeroOffset( edgesTex, coords, ivec2( 1, 0 ) ).r;

				// Ok, we know how this pattern looks like, now it is time for getting
				// the actual area:
				weights.rg = SMAAArea( areaTex, sqrt_d, e1, e2, float( subsampleIndices.y ) );
			}

			if ( e.r > 0.0 ) { // Edge at west
				vec2 d;

				// Find the distance to the top:
				vec2 coords;

				coords.y = SMAASearchYUp( edgesTex, searchTex, offset[ 1 ].xy, offset[ 2 ].z );
				coords.x = offset[ 0 ].x; // offset[1].x = texcoord.x - 0.25 * resolution.x;
				d.x = coords.y;

				// Fetch the top crossing edges:
				float e1 = texture2D( edgesTex, coords, 0.0 ).g;

				// Find the distance to the bottom:
				coords.y = SMAASearchYDown( edgesTex, searchTex, offset[ 1 ].zw, offset[ 2 ].w );
				d.y = coords.y;

				// We want the distances to be in pixel units:
				d = d / resolution.y - pixcoord.y;

				// SMAAArea below needs a sqrt, as the areas texture is compressed
				// quadratically:
				vec2 sqrt_d = sqrt( abs( d ) );

				// Fetch the bottom crossing edges:
				coords.y -= 1.0 * resolution.y; // WebGL port note: Added
				float e2 = SMAASampleLevelZeroOffset( edgesTex, coords, ivec2( 0, 1 ) ).g;

				// Get the area for this direction:
				weights.ba = SMAAArea( areaTex, sqrt_d, e1, e2, float( subsampleIndices.x ) );
			}

			return weights;
		}

		void main() {

			gl_FragColor = SMAABlendingWeightCalculationPS( vUv, vPixcoord, vOffset, tDiffuse, tArea, tSearch, ivec4( 0.0 ) );

		}`},tr={name:"SMAABlendShader",uniforms:{tDiffuse:{value:null},tColor:{value:null},resolution:{value:new $r(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 2 ];

		void SMAANeighborhoodBlendingVS( vec2 texcoord ) {
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -1.0, 0.0, 0.0, 1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4( 1.0, 0.0, 0.0, -1.0 ); // WebGL port note: Changed sign in W component
		}

		void main() {

			vUv = uv;

			SMAANeighborhoodBlendingVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform sampler2D tColor;
		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 2 ];

		vec4 SMAANeighborhoodBlendingPS( vec2 texcoord, vec4 offset[ 2 ], sampler2D colorTex, sampler2D blendTex ) {
			// Fetch the blending weights for current pixel:
			vec4 a;
			a.xz = texture2D( blendTex, texcoord ).xz;
			a.y = texture2D( blendTex, offset[ 1 ].zw ).g;
			a.w = texture2D( blendTex, offset[ 1 ].xy ).a;

			// Is there any blending weight with a value greater than 0.0?
			if ( dot(a, vec4( 1.0, 1.0, 1.0, 1.0 )) < 1e-5 ) {
				return texture2D( colorTex, texcoord, 0.0 );
			} else {
				// Up to 4 lines can be crossing a pixel (one through each edge). We
				// favor blending by choosing the line with the maximum weight for each
				// direction:
				vec2 offset;
				offset.x = a.a > a.b ? a.a : -a.b; // left vs. right
				offset.y = a.g > a.r ? -a.g : a.r; // top vs. bottom // WebGL port note: Changed signs

				// Then we go in the direction that has the maximum weight:
				if ( abs( offset.x ) > abs( offset.y )) { // horizontal vs. vertical
					offset.y = 0.0;
				} else {
					offset.x = 0.0;
				}

				// Fetch the opposite color and lerp by hand:
				vec4 C = texture2D( colorTex, texcoord, 0.0 );
				texcoord += sign( offset ) * resolution;
				vec4 Cop = texture2D( colorTex, texcoord, 0.0 );
				float s = abs( offset.x ) > abs( offset.y ) ? abs( offset.x ) : abs( offset.y );

				// WebGL port note: Added gamma correction
				C.xyz = pow(C.xyz, vec3(2.2));
				Cop.xyz = pow(Cop.xyz, vec3(2.2));
				vec4 mixed = mix(C, Cop, s);
				mixed.xyz = pow(mixed.xyz, vec3(1.0 / 2.2));

				return mixed;
			}
		}

		void main() {

			gl_FragColor = SMAANeighborhoodBlendingPS( vUv, vOffset, tColor, tDiffuse );

		}`};var or=class extends Qt{constructor(t,r){super(),this.edgesRT=new zs(t,r,{depthBuffer:!1,type:As}),this.edgesRT.texture.name="SMAAPass.edges",this.weightsRT=new zs(t,r,{depthBuffer:!1,type:As}),this.weightsRT.texture.name="SMAAPass.weights";let s=this,a=new Image;a.src=this.getAreaTexture(),a.onload=function(){s.areaTexture.needsUpdate=!0},this.areaTexture=new Ds,this.areaTexture.name="SMAAPass.area",this.areaTexture.image=a,this.areaTexture.minFilter=ml,this.areaTexture.generateMipmaps=!1,this.areaTexture.flipY=!1;let c=new Image;c.src=this.getSearchTexture(),c.onload=function(){s.searchTexture.needsUpdate=!0},this.searchTexture=new Ds,this.searchTexture.name="SMAAPass.search",this.searchTexture.image=c,this.searchTexture.magFilter=Cs,this.searchTexture.minFilter=Cs,this.searchTexture.generateMipmaps=!1,this.searchTexture.flipY=!1,this.uniformsEdges=tn.clone(Ma.uniforms),this.uniformsEdges.resolution.value.set(1/t,1/r),this.materialEdges=new en({defines:Object.assign({},Ma.defines),uniforms:this.uniformsEdges,vertexShader:Ma.vertexShader,fragmentShader:Ma.fragmentShader}),this.uniformsWeights=tn.clone(Sa.uniforms),this.uniformsWeights.resolution.value.set(1/t,1/r),this.uniformsWeights.tDiffuse.value=this.edgesRT.texture,this.uniformsWeights.tArea.value=this.areaTexture,this.uniformsWeights.tSearch.value=this.searchTexture,this.materialWeights=new en({defines:Object.assign({},Sa.defines),uniforms:this.uniformsWeights,vertexShader:Sa.vertexShader,fragmentShader:Sa.fragmentShader}),this.uniformsBlend=tn.clone(tr.uniforms),this.uniformsBlend.resolution.value.set(1/t,1/r),this.uniformsBlend.tDiffuse.value=this.weightsRT.texture,this.materialBlend=new en({uniforms:this.uniformsBlend,vertexShader:tr.vertexShader,fragmentShader:tr.fragmentShader}),this.fsQuad=new Et(null)}render(t,r,s){this.uniformsEdges.tDiffuse.value=s.texture,this.fsQuad.material=this.materialEdges,t.setRenderTarget(this.edgesRT),this.clear&&t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.materialWeights,t.setRenderTarget(this.weightsRT),this.clear&&t.clear(),this.fsQuad.render(t),this.uniformsBlend.tColor.value=s.texture,this.fsQuad.material=this.materialBlend,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(r),this.clear&&t.clear(),this.fsQuad.render(t))}setSize(t,r){this.edgesRT.setSize(t,r),this.weightsRT.setSize(t,r),this.materialEdges.uniforms.resolution.value.set(1/t,1/r),this.materialWeights.uniforms.resolution.value.set(1/t,1/r),this.materialBlend.uniforms.resolution.value.set(1/t,1/r)}getAreaTexture(){return"data:image/png;base64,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"}getSearchTexture(){return"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEIAAAAhCAAAAABIXyLAAAAAOElEQVRIx2NgGAWjYBSMglEwEICREYRgFBZBqDCSLA2MGPUIVQETE9iNUAqLR5gIeoQKRgwXjwAAGn4AtaFeYLEAAAAASUVORK5CYII="}dispose(){this.edgesRT.dispose(),this.weightsRT.dispose(),this.areaTexture.dispose(),this.searchTexture.dispose(),this.materialEdges.dispose(),this.materialWeights.dispose(),this.materialBlend.dispose(),this.fsQuad.dispose()}};var Aa="varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",on="vec3 san(vec3 c){ return any(greaterThan(floatBitsToUint(c) & uvec3(0x7fffffffu), uvec3(0x7f800000u))) ? vec3(0.) : min(c,vec3(6e4)); }";function Ps(e,t,r){let s=t.getRenderTarget(),a=t.getClearColor(new e.Color),c=t.getClearAlpha();t.setClearColor(0,0);try{for(let C of r)C&&(t.setRenderTarget(C),t.clear(!0,!1,!1))}finally{t.setRenderTarget(s),t.setClearColor(a,c)}}function Ls({THREE:e,renderer:t,scene:r,cam:s,cine:a=!0,low:c=!1}){let C=t.getPixelRatio(),x=t.getSize(new e.Vector2),L=Math.max(1,Math.floor(x.x*C)),v=Math.max(1,Math.floor(x.y*C)),N={enabled:!0,shutter:.6,maxLen:.035,minPx:.35,cutDist:400,cutAngle:.7,active:!1},O={enabled:!0,min:.55,max:1.35,ref:-2.4,strength:.5,rateToBright:2.4,rateToDark:.7,linear:1,lumMin:.03,lumMax:24},p={enabled:!1,amount:.65,clamp:.15,depthTol:.06,cutAngle:.5,active:!1},h={enabled:!1,radius:.03,intensity:1,bias:.12,maxPx:48,debug:!1,active:!1},f=new URLSearchParams(location.search).get("hdr")==="rg11b10",U=G=>(f&&(G.texture.internalFormat="R11F_G11F_B10F"),G);if(f){let G=t.getContext(),w=G.texImage2D;G.texImage2D=function(){return arguments.length>=9&&arguments[2]===G.R11F_G11F_B10F&&arguments[6]===G.RGBA&&(arguments[6]=G.RGB),w.apply(G,arguments)}}let j=new Ha(t);U(j.renderTarget1),U(j.renderTarget2),j.renderTarget1.depthBuffer=j.renderTarget2.depthBuffer=!1;class ve extends Qt{constructor(){super(),this.needsSwap=!1,this.useRT=!1,this.jx=0,this.jy=0,this.rt=U(new e.WebGLRenderTarget(L,v,{type:e.HalfFloatType,depthTexture:new e.DepthTexture(L,v)}))}render(w,g,_){let V=w.autoClear;if(w.autoClear=!1,w.setRenderTarget(this.useRT?this.rt:_),w.clear(!0,!0,!0),this.jx||this.jy){let $=s.projectionMatrix.elements,ee=$[8],ge=$[9],Se=this.rt;$[8]+=2*this.jx/Se.width,$[9]+=2*this.jy/Se.height;try{w.render(r,s)}finally{$[8]=ee,$[9]=ge}}else w.render(r,s);w.autoClear=V}setSize(w,g){this.rt.setSize(w,g),this.rt.depthTexture.image.width=w,this.rt.depthTexture.image.height=g}}let he=new ve;j.addPass(he);let Y=`
    uniform float near; uniform float far;
    float viewZ(float d){ return (near*far)/((far-near)*d-far); } // perspective depth -> view z (negative)`,D="float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715)))); }";class ne extends Qt{constructor(){super(),this.blur=!1,this.histOk=!1,this.histVP=new e.Matrix4,this.histRel=new e.Matrix4,this.invVP=new e.Matrix4,this.w=L,this.h=v,this.hist=null,this.tmp=null,this.aoA=null,this.aoB=null;let w=(g,_)=>new e.ShaderMaterial({uniforms:g,vertexShader:Aa,depthTest:!1,depthWrite:!1,fragmentShader:_});this.u={tColor:{value:null},tDepth:{value:null},invVP:{value:new e.Matrix4},prevVP:{value:new e.Matrix4},scale:{value:.5},maxLen:{value:.035},res:{value:new e.Vector2(L,v)}},this.mBlur=w(this.u,`
        uniform sampler2D tColor; uniform sampler2D tDepth; uniform mat4 invVP; uniform mat4 prevVP; uniform float scale; uniform float maxLen; uniform vec2 res; varying vec2 vUv;
        ${D}
        void main(){
          vec4 c0=texture2D(tColor,vUv);
          float d=texture2D(tDepth,vUv).x;
          vec4 w=invVP*vec4(vUv*2.-1.,d*2.-1.,1.); w/=w.w;      // world position of this pixel
          vec4 pc=prevVP*w;                                       // where it was last frame
          if(pc.w<=1e-4){ gl_FragColor=vec4(c0.rgb,1.); return; }
          vec2 v=(vUv-pc.xy/pc.w*.5-.5)*scale;                    // uv delta over the shutter interval
          vec2 vp=v*res; float lp=length(vp), cap=maxLen*res.y;
          if(lp>cap){ v*=cap/lp; lp=cap; }
          if(lp<0.6){ gl_FragColor=vec4(c0.rgb,1.); return; }     // sub-pixel: pass through
          float j=ign(gl_FragCoord.xy);
          float n=clamp(ceil(lp*.5),12.,32.);                     // taps grow with blur length (~2 px apart) so long swells stay smooth
          vec3 acc=vec3(0.);
          for(int i=0;i<32;i++){ if(float(i)>=n) break; float tt=(float(i)+j)/n-.5; acc+=texture2D(tColor,vUv+v*tt).rgb; }
          gl_FragColor=vec4(acc/n,1.); }`),this.mCopy=w({tColor:{value:null}},"uniform sampler2D tColor; varying vec2 vUv; void main(){ gl_FragColor=vec4(texture2D(tColor,vUv).rgb,1.); }"),this.uT={tColor:{value:null},tDepth:{value:null},tHist:{value:null},invVP:{value:null},histVP:{value:null},res:{value:new e.Vector2(L,v)},near:{value:1},far:{value:1e3},w:{value:.65},clampK:{value:.15},tol:{value:.06},valid:{value:0}},this.mTrail=w(this.uT,`
        uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tHist; uniform mat4 invVP; uniform mat4 histVP; uniform vec2 res;
        uniform float w, clampK, tol, valid; varying vec2 vUv;
        ${Y}
        vec3 histCR(vec2 uv){ // 5-tap Catmull-Rom: resampling the history every frame with bilinear would soften static detail while the camera creeps
          vec2 sp=uv*res, tp=floor(sp-.5)+.5, f=sp-tp;
          vec2 w0=f*(-.5+f*(1.-.5*f)), w1=1.+f*f*(-2.5+1.5*f), w2=f*(.5+f*(2.-1.5*f)), w3=f*f*(-.5+.5*f);
          vec2 w12=w1+w2, t12=(tp+w2/w12)/res, t0=(tp-1.)/res, t3=(tp+2.)/res;
          vec3 s=texture2D(tHist,vec2(t12.x,t0.y)).rgb*(w12.x*w0.y)+texture2D(tHist,vec2(t0.x,t12.y)).rgb*(w0.x*w12.y)+texture2D(tHist,t12).rgb*(w12.x*w12.y)
                +texture2D(tHist,vec2(t3.x,t12.y)).rgb*(w3.x*w12.y)+texture2D(tHist,vec2(t12.x,t3.y)).rgb*(w12.x*w3.y);
          return max(s/(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y),vec3(0.)); }
        void main(){
          vec3 c=texture2D(tColor,vUv).rgb;
          float d=texture2D(tDepth,vUv).x;
          float zl=log2(max(-viewZ(d),1e-4));
          vec4 wp=invVP*vec4(vUv*2.-1.,d*2.-1.,1.); wp/=wp.w;     // world position of this pixel
          vec4 pc=histVP*wp;                                      // where the history camera saw it
          vec2 puv=pc.xy/max(pc.w,1e-6)*.5+.5;
          if(valid<.5 || pc.w<=1e-4 || any(lessThan(puv,vec2(0.))) || any(greaterThan(puv,vec2(1.)))){ gl_FragColor=vec4(c,zl); return; } // off-screen / reset
          vec3 h=histCR(puv);
          float hz=texelFetch(tHist,ivec2(clamp(puv*res,vec2(0.),res-1.)),0).a;  // log2 distance stored with the history
          float dz=abs(hz-log2(pc.w));                                           // vs where this surface should have been
          float mpx=length((vUv-puv)*res);                                       // camera-induced motion, px
          float camMove=smoothstep(.75,4.,mpx);
          // a depth mismatch with a still camera is a moving object (keep it: that is the trail); with a moving camera it is a disocclusion (drop it)
          float disocc=smoothstep(tol,tol*4.,dz)*camMove;
          // lenient neighbourhood clamp: a widened min/max box, applied only partly while the camera creeps, fully during fast camera moves
          vec2 t=1./res;
          vec3 a1=texture2D(tColor,vUv+vec2(t.x,0.)).rgb, a2=texture2D(tColor,vUv-vec2(t.x,0.)).rgb, a3=texture2D(tColor,vUv+vec2(0.,t.y)).rgb, a4=texture2D(tColor,vUv-vec2(0.,t.y)).rgb;
          vec3 mn=min(c,min(min(a1,a2),min(a3,a4))), mx=max(c,max(max(a1,a2),max(a3,a4)));
          vec3 ext=(mx-mn)*.5+.03*max(dot(mx,vec3(.2126,.7152,.0722)),.02);
          h=mix(h,clamp(h,mn-ext,mx+ext),mix(clampK,1.,camMove));
          gl_FragColor=vec4(mix(c,h,w*(1.-disocc)),zl); }`),this.uAO={tDepth:{value:null},res:{value:new e.Vector2(L,v)},near:{value:1},far:{value:1e3},pInv:{value:new e.Vector2(1,1)},projScale:{value:500},radius:{value:.02},intensity:{value:1},bias:{value:.12},maxPx:{value:48}},this.mAO=w(this.uAO,`
        uniform sampler2D tDepth; uniform vec2 res; uniform vec2 pInv; uniform float projScale, radius, intensity, bias, maxPx; varying vec2 vUv;
        ${Y}
        ${D}
        vec3 vpos(ivec2 p){ p=clamp(p,ivec2(0),ivec2(res)-1); float z=viewZ(texelFetch(tDepth,p,0).x); return vec3(((vec2(p)+.5)/res*2.-1.)*pInv*(-z),z); }
        void main(){
          ivec2 ip=ivec2(gl_FragCoord.xy)*2;
          float d=texelFetch(tDepth,ip,0).x;
          if(d>=.999999){ gl_FragColor=vec4(1.,6e4,0.,1.); return; }          // sky / cleared
          vec3 P=vpos(ip);
          vec3 x1=vpos(ip+ivec2(1,0))-P, x0=P-vpos(ip-ivec2(1,0)), y1=vpos(ip+ivec2(0,1))-P, y0=P-vpos(ip-ivec2(0,1));
          vec3 N=normalize(cross(abs(x1.z)<abs(x0.z)?x1:x0, abs(y1.z)<abs(y0.z)?y1:y0)); // normal from the smoother side: no halos at silhouettes
          float rPx=min(radius*projScale,maxPx);                // radius is a fraction of view distance, so its screen size is constant
          float R=rPx/projScale*(-P.z), R2=R*R;
          if(rPx<1.){ gl_FragColor=vec4(1.,-P.z,0.,1.); return; }
          float j=ign(gl_FragCoord.xy)*6.2831853, occ=0.;
          for(int i=0;i<12;i++){
            float a=(float(i)+.5)/12., ang=a*7.*6.2831853+j;   // 7-turn spiral, per-pixel rotation
            vec3 v=vpos(ip+ivec2(vec2(cos(ang),sin(ang))*a*rPx))-P;
            float vv=dot(v,v);
            occ+=max(0.,1.-vv/R2)*max(0.,dot(v,N)*inversesqrt(vv+1e-4*R2)-bias); }
          gl_FragColor=vec4(clamp(1.-intensity*occ/3.,0.,1.),-P.z,0.,1.); }`),this.uAOB={tAO:{value:null},dir:{value:new e.Vector2(1,0)},hres:{value:new e.Vector2(L>>1,v>>1)}},this.mAOBlur=w(this.uAOB,`
        uniform sampler2D tAO; uniform vec2 dir; uniform vec2 hres; varying vec2 vUv;
        void main(){
          ivec2 p=ivec2(gl_FragCoord.xy), mx=ivec2(hres)-1; vec2 c=texelFetch(tAO,p,0).xy; float s=c.x, ws=1., k=1./(.03*c.y);
          for(int i=-4;i<=4;i++){ if(i==0) continue;
            vec2 t=texelFetch(tAO,clamp(p+ivec2(dir)*i,ivec2(0),mx),0).xy;
            float wt=exp(-float(i*i)*.125)*max(0.,1.-abs(t.y-c.y)*k); s+=t.x*wt; ws+=wt; }
          gl_FragColor=vec4(s/ws,c.y,0.,1.); }`),this.uAOC={tColor:{value:null},tDepth:{value:null},tAO:{value:null},hres:{value:new e.Vector2(L>>1,v>>1)},near:{value:1},far:{value:1e3},dbg:{value:0}},this.mAOComp=w(this.uAOC,`
        uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tAO; uniform vec2 hres; uniform float dbg; varying vec2 vUv;
        ${Y}
        void main(){
          vec4 c=texture2D(tColor,vUv); float d=texture2D(tDepth,vUv).x;
          if(d>=.999999){ gl_FragColor=vec4(c.rgb,1.); return; }
          float z=-viewZ(d), k=1./(.03*z);
          vec2 hp=vUv*hres-.5, f=fract(hp); ivec2 b=ivec2(floor(hp)), mx=ivec2(hres)-1;
          float s=0., ws=1e-4;                                    // joint bilateral upsample: bilinear weights x depth similarity
          for(int y=0;y<2;y++) for(int x=0;x<2;x++){
            vec2 t=texelFetch(tAO,clamp(b+ivec2(x,y),ivec2(0),mx),0).xy;
            float wt=(x==0?1.-f.x:f.x)*(y==0?1.-f.y:f.y)*max(1e-3,1.-abs(t.y-z)*k); s+=t.x*wt; ws+=wt; }
          gl_FragColor=vec4(dbg>.5 ? vec3(.6*s/ws) : c.rgb*(s/ws),1.); }`),this.fsQuad=new Et(this.mCopy),this.taa=!1,this.direct=!1,this.outTex=null,this.mTaa=null}draw(w,g,_){this.fsQuad.material=g,w.setRenderTarget(_),this.fsQuad.render(w)}alloc(){let w=(V,$,ee,ge=!0)=>{let Se=new e.WebGLRenderTarget(V,$,{type:e.HalfFloatType,depthBuffer:!1,minFilter:ee,magFilter:ee});return ge?U(Se):Se},g=Math.max(1,this.w>>1),_=Math.max(1,this.h>>1);(p.enabled||this.taa)&&!this.hist&&(this.hist=[w(this.w,this.h,e.LinearFilter),w(this.w,this.h,e.LinearFilter)],this.histOk=!1,this.zeroHist=!0),h.enabled&&!this.aoA&&(this.aoA=w(g,_,e.NearestFilter,!1),this.aoB=w(g,_,e.NearestFilter,!1)),h.enabled&&(p.enabled||this.taa||this.blur)&&!this.tmp&&(this.tmp=w(this.w,this.h,e.LinearFilter))}render(w,g){this.alloc(),this.zeroHist&&this.hist&&(Ps(e,w,this.hist),this.zeroHist=!1);let _=he.rt.depthTexture,V=he.rt.texture,$=!1,ee=s.near,ge=s.far,Se=!p.enabled&&!this.taa&&!this.blur;if(this.outTex=g?g.texture:null,h.enabled){let xe=s.projectionMatrix.elements;this.uAO.tDepth.value=_,this.uAO.near.value=ee,this.uAO.far.value=ge,this.uAO.pInv.value.set(1/xe[0],1/xe[5]),this.uAO.projScale.value=.5*this.h*xe[5],this.uAO.radius.value=h.radius,this.uAO.intensity.value=h.intensity,this.uAO.bias.value=h.bias,this.uAO.maxPx.value=h.maxPx,this.draw(w,this.mAO,this.aoA),this.uAOB.tAO.value=this.aoA.texture,this.uAOB.dir.value.set(1,0),this.draw(w,this.mAOBlur,this.aoB),this.uAOB.tAO.value=this.aoB.texture,this.uAOB.dir.value.set(0,1),this.draw(w,this.mAOBlur,this.aoA);let ze=this.uAOC;ze.tColor.value=V,ze.tDepth.value=_,ze.tAO.value=this.aoA.texture,ze.near.value=ee,ze.far.value=ge,ze.dbg.value=h.debug?1:0,this.draw(w,this.mAOComp,Se?g:this.tmp),Se?$=!0:V=this.tmp.texture}if(p.enabled){let xe=this.uT,ze=this.hist[0],me=this.hist[1];xe.tColor.value=V,xe.tDepth.value=_,xe.tHist.value=ze.texture,xe.invVP.value=this.invVP,xe.histVP.value=this.histRel,xe.near.value=ee,xe.far.value=ge,xe.valid.value=this.histOk?1:0,xe.w.value=Math.pow(e.MathUtils.clamp(p.amount,0,.98),e.MathUtils.clamp(de*60,.25,4)),xe.clampK.value=p.clamp,xe.tol.value=p.depthTol,this.draw(w,this.mTrail,me),this.hist[0]=me,this.hist[1]=ze,this.histVP.copy(Me),this.histOk=!0,V=me.texture}else if(this.taa){let xe=this.mTaa.uniforms,ze=this.hist[0],me=this.hist[1];xe.tColor.value=V,xe.tDepth.value=_,xe.tHist.value=ze.texture,xe.invVP.value=this.invVP,xe.histVP.value=this.histRel,xe.valid.value=this.histOk?1:0,this.draw(w,this.mTaa,me),this.hist[0]=me,this.hist[1]=ze,this.histVP.copy(Me),this.histOk=!0,V=me.texture}this.blur?(this.u.tColor.value=V,this.u.tDepth.value=_,this.draw(w,this.mBlur,g)):!$&&this.direct?this.outTex=V:$||(this.mCopy.uniforms.tColor.value=V,this.draw(w,this.mCopy,g))}setSize(w,g){this.w=w,this.h=g,this.u.res.value.set(w,g),this.uT.res.value.set(w,g),this.uAO.res.value.set(w,g);let _=Math.max(1,w>>1),V=Math.max(1,g>>1);this.uAOB.hres.value.set(_,V),this.uAOC.hres.value.set(_,V);for(let $ of[this.tmp,...this.hist||[]])$&&$.setSize(w,g);this.hist&&(this.zeroHist=!0);for(let $ of[this.aoA,this.aoB])$&&$.setSize(_,V);this.mTaa&&this.mTaa.uniforms.res.value.set(w,g),this.histOk=!1}dispose(){for(let w of[this.tmp,this.aoA,this.aoB,...this.hist||[]])w&&w.dispose();this.hist=this.tmp=this.aoA=this.aoB=null}}let te=new ne;te.enabled=!1,j.addPass(te);let Q=new er(r,s,{focus:30,aperture:1e-4,maxblur:.002});Q.materialBokeh.defines.DEPTH_PACKING=0,Q.materialBokeh.needsUpdate=!0,Q.renderTargetDepth.dispose(),Q.render=function(G,w,g){let _=this.uniforms;_.tColor.value=te.enabled?g.texture:he.rt.texture,_.tDepth.value=he.rt.depthTexture,_.nearClip.value=s.near,_.farClip.value=s.far,G.setRenderTarget(this.renderToScreen?null:w),this.fsQuad.render(G)},Q.setSize=function(G,w){this.uniforms.aspect.value=G/w},j.addPass(Q);let Ae=a?{strength:.6,radius:.5,threshold:.72,separableBlurMaterials:[]}:new ea(new e.Vector2(L,v),.8,.5,.72);a||j.addPass(Ae);class Ce extends Qt{constructor(){super();let w=(g,_)=>new e.WebGLRenderTarget(g,g,{type:_,depthBuffer:!1,magFilter:e.NearestFilter,minFilter:e.NearestFilter});this.t64=w(64,e.HalfFloatType),this.t8=w(8,e.HalfFloatType),this.t1=w(1,e.HalfFloatType),this.sA=w(1,e.FloatType),this.sB=w(1,e.FloatType),this.first=!0,this.snap=!0,this.mDown=new e.ShaderMaterial({uniforms:{tSrc:{value:null},lumMax:{value:24},lumMin:{value:.03}},vertexShader:Aa,depthTest:!1,fragmentShader:`
        uniform sampler2D tSrc; uniform float lumMax; uniform float lumMin; varying vec2 vUv;
        void main(){ vec2 base=floor(gl_FragCoord.xy)/64.; vec3 acc=vec3(0.);
          for(int y=0;y<4;y++) for(int x=0;x<4;x++){
            vec2 uv=base+(vec2(float(x),float(y))+.5)/256.;
            vec3 c=texture2D(tSrc,uv).rgb; float l=clamp(dot(c,vec3(.2126,.7152,.0722)),lumMin,lumMax);
            float k=length(uv-.5)*2.; float wt=mix(1.,.35,smoothstep(.2,1.1,k)); // centre-weighted metering
            acc+=vec3(log(l)*wt,wt,l*l*wt); }
          gl_FragColor=vec4(acc/16.,1.); }`}),this.mReduce=new e.ShaderMaterial({uniforms:{tSrc:{value:null}},vertexShader:Aa,depthTest:!1,fragmentShader:`
        uniform sampler2D tSrc; varying vec2 vUv;
        void main(){ ivec2 b=ivec2(gl_FragCoord.xy)*8; vec3 acc=vec3(0.);
          for(int y=0;y<8;y++) for(int x=0;x<8;x++) acc+=texelFetch(tSrc,b+ivec2(x,y),0).rgb;
          gl_FragColor=vec4(acc/64.,1.); }`}),this.mAdapt=new e.ShaderMaterial({uniforms:{tAvg:{value:null},tPrev:{value:null},dt:{value:.016},base:{value:1.05},ref:{value:-3.2},strength:{value:.5},eMin:{value:.55},eMax:{value:1.35},up:{value:2.4},down:{value:.7},snap:{value:1},on:{value:1},lin:{value:1}},vertexShader:Aa,depthTest:!1,fragmentShader:`
        uniform sampler2D tAvg; uniform sampler2D tPrev; uniform float dt, base, ref, strength, eMin, eMax, up, down, snap, on, lin; varying vec2 vUv;
        void main(){ vec3 m=texelFetch(tAvg,ivec2(0),0).rgb; float lnL=mix(m.x/max(m.y,1e-4),0.5*log(max(m.z/max(m.y,1e-4),1e-6)),lin);
          float target=on>.5 ? clamp(base*exp(-(lnL-ref)*strength),eMin,eMax) : base;
          float prev=texelFetch(tPrev,ivec2(0),0).r; float lp=log(max(prev,1e-3)), lt=log(target);
          float rate=lt<lp ? up : down;                                  // brighter view: fast, darker view: slow
          float e=snap>.5 ? target : exp(mix(lp,lt,1.-exp(-dt*rate)));
          gl_FragColor=vec4(e,lnL,0.,1.); }`}),this.mTone=new e.RawShaderMaterial({uniforms:{tDiffuse:{value:null},tExp:{value:null},toneMappingExposure:{value:1}},vertexShader:"precision highp float; uniform mat4 modelViewMatrix; uniform mat4 projectionMatrix; attribute vec3 position; attribute vec2 uv; varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",fragmentShader:`precision highp float; uniform sampler2D tDiffuse; uniform sampler2D tExp;
        #include <tonemapping_pars_fragment>
        #include <colorspace_pars_fragment>
        varying vec2 vUv;
        void main(){ gl_FragColor=texture2D(tDiffuse,vUv);
          gl_FragColor.rgb*=texture2D(tExp,vec2(.5)).r;  // auto exposure (toneMappingExposure uniform stays 1)
          #ifdef LINEAR_TONE_MAPPING
            gl_FragColor.rgb=LinearToneMapping(gl_FragColor.rgb);
          #elif defined(REINHARD_TONE_MAPPING)
            gl_FragColor.rgb=ReinhardToneMapping(gl_FragColor.rgb);
          #elif defined(CINEON_TONE_MAPPING)
            gl_FragColor.rgb=OptimizedCineonToneMapping(gl_FragColor.rgb);
          #elif defined(ACES_FILMIC_TONE_MAPPING)
            gl_FragColor.rgb=ACESFilmicToneMapping(gl_FragColor.rgb);
          #elif defined(AGX_TONE_MAPPING)
            gl_FragColor.rgb=AgXToneMapping(gl_FragColor.rgb);
          #endif
          #ifdef SRGB_TRANSFER
            gl_FragColor=sRGBTransferOETF(gl_FragColor);
          #endif
        }`}),this.fsQuad=new Et(this.mDown),this.dt=1/60,this._cs=null,this._tm=null}pass(w,g,_){this.fsQuad.material=g,w.setRenderTarget(_),this.fsQuad.render(w)}render(w,g,_){if(this.zeroed||(this.zeroed=!0,Ps(e,w,[this.sA,this.sB])),this._cs!==w.outputColorSpace||this._tm!==w.toneMapping){this._cs=w.outputColorSpace,this._tm=w.toneMapping;let ee={};e.ColorManagement.getTransfer(this._cs)===e.SRGBTransfer&&(ee.SRGB_TRANSFER="");let ge={[e.LinearToneMapping]:"LINEAR_TONE_MAPPING",[e.ReinhardToneMapping]:"REINHARD_TONE_MAPPING",[e.CineonToneMapping]:"CINEON_TONE_MAPPING",[e.ACESFilmicToneMapping]:"ACES_FILMIC_TONE_MAPPING",[e.AgXToneMapping]:"AGX_TONE_MAPPING"}[this._tm];ge&&(ee[ge]=""),this.mTone.defines=ee,this.mTone.needsUpdate=!0}O.enabled&&(this.mDown.uniforms.tSrc.value=_.texture,this.mDown.uniforms.lumMax.value=O.lumMax,this.mDown.uniforms.lumMin.value=O.lumMin,this.pass(w,this.mDown,this.t64),this.mReduce.uniforms.tSrc.value=this.t64.texture,this.pass(w,this.mReduce,this.t8),this.mReduce.uniforms.tSrc.value=this.t8.texture,this.pass(w,this.mReduce,this.t1));let V=this.mAdapt.uniforms;V.tAvg.value=this.t1.texture,V.tPrev.value=this.sA.texture,V.dt.value=Math.min(this.dt,.1),V.base.value=w.toneMappingExposure,V.ref.value=O.ref,V.strength.value=O.strength,V.eMin.value=O.min,V.eMax.value=O.max,V.up.value=O.rateToBright,V.down.value=O.rateToDark,V.lin.value=O.linear,V.snap.value=this.snap?1:0,V.on.value=O.enabled?1:0,this.snap=!1,this.pass(w,this.mAdapt,this.sB);let $=this.sA;this.sA=this.sB,this.sB=$,this.mTone.uniforms.tDiffuse.value=_.texture,this.mTone.uniforms.tExp.value=this.sA.texture,this.pass(w,this.merge?this.mMerge:this.mTone,this.merge||this.renderToScreen?null:g)}}let Ve=new Ce;j.addPass(Ve);let E=new or(L,v);j.addPass(E);let be=new $o({uniforms:{tDiffuse:{value:null},ca:{value:.012},time:{value:0},grain:{value:.045},res:{value:new e.Vector2(L,v)}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`uniform sampler2D tDiffuse; uniform float ca; uniform float time; uniform float grain; uniform vec2 res; varying vec2 vUv;
    void main(){
      vec2 c=vUv-.5; float r2=dot(c,c);
      vec2 uv=.5+c*(1.-0.035*r2);              // barrel, pulls the corners in a touch
      vec2 o=c*r2*ca;                           // fringing grows toward the edges, zero at center
      vec3 col=vec3(texture2D(tDiffuse,uv+o).r, texture2D(tDiffuse,uv).g, texture2D(tDiffuse,uv-o).b);
      col*=mix(1.,smoothstep(0.75,0.12,r2*1.6),0.55); // vignette
      float n=fract(sin(dot(floor(vUv*res)+fract(time*7.31)*91.7,vec2(12.9898,78.233)))*43758.5453);
      col+=(n-.5)*grain*(1.-dot(col,vec3(.33))*0.6); // grain sits mostly in the shadows, like film
      gl_FragColor=vec4(col,1.); }`});a||j.addPass(be);let T=a?pl({THREE:e,renderer:t,cam:s,composer:j,scenePass:he,mbPass:te,dof:Q,tonePass:Ve,smaa:E,bloom:Ae,FS_VERT:Aa,low:c,hdr:U}):null,Me=new e.Matrix4,R=new e.Matrix4,le=new e.Matrix4,ke=new e.Matrix4,Qe=new e.Matrix4,pe=new e.Vector3,Ue=new e.Vector3,De=new e.Quaternion,Oe=1,_e=new URLSearchParams(location.search).get("postpr")!=="0",Ke=!1,de=1/60,q=!1,S=L;function k(G,w){t.setSize(G,w),s.aspect=G/w,s.updateProjectionMatrix();let g=t.getPixelRatio();S=Math.max(1,Math.floor(G*g)),_e&&j.setPixelRatio(g),j.setSize(G,w),be.uniforms.res.value.set(G,w),q=!0,T&&T.setSize()}function P({dt:G=1/60,t:w=0,ca:g,focus:_,aperture:V,maxblur:$}={}){de=Math.max(G,1e-4),Ve.dt=de,_!==void 0&&(Q.uniforms.focus.value=_),V!==void 0&&(Q.uniforms.aperture.value=V),$!==void 0&&(Q.uniforms.maxblur.value=$),g!==void 0&&(be.uniforms.ca.value=g),be.uniforms.time.value=w,T&&(T.time=w);let ee=!!T&&T.taaOn()&&!p.enabled;s.updateMatrixWorld(),Me.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),pe.setFromMatrixPosition(s.matrixWorld),ke.makeTranslation(pe.x,pe.y,pe.z),le.copy(Me).invert().premultiply(Qe.makeTranslation(-pe.x,-pe.y,-pe.z));let ge=!1,Se=Ke?s.position.distanceTo(Ue):0,xe=Ke?De.angleTo(s.quaternion):0;if(Ke&&!q&&N.enabled){let ut=Math.min(Math.max(_===void 0?Q.uniforms.focus.value:_,3),60),ot=s.fov*Math.PI/180,bt=(xe+Se/ut)/ot*v,Ot=e.MathUtils.clamp(N.shutter*(1/60)/de,.15,2);if(Se<N.cutDist&&xe<N.cutAngle&&bt*Ot>N.minPx){ge=!0;let Dt=te.u;Dt.prevVP.value.multiplyMatrices(R,ke),Dt.invVP.value.copy(le),Dt.scale.value=Ot,Dt.maxLen.value=N.maxLen}}let ze=p.enabled||ee;(!ze||!Ke||q||Se>=N.cutDist||xe>=Math.min(N.cutAngle,p.cutAngle))&&(te.histOk=!1),ze?(te.invVP.copy(le),te.histRel.multiplyMatrices(te.histVP,ke)):te.hist&&(te.hist.forEach(ut=>ut.dispose()),te.hist=null),!h.enabled&&te.aoA&&(te.aoA.dispose(),te.aoB.dispose(),te.aoA=te.aoB=null),!h.enabled&&te.tmp&&(te.tmp.dispose(),te.tmp=null),te.blur=ge,te.taa=ee;let me=ge||p.enabled||h.enabled||ee;N.active=ge,p.active=p.enabled,h.active=h.enabled;let tt=.4*Q.uniforms.maxblur.value*S>=Oe;te.enabled=me,Q.enabled=tt,he.useRT=me||tt||!!T,T&&T.jitter(ee),R.copy(Me),Ue.copy(s.position),De.copy(s.quaternion),Ke=!0,q=!1}function X(){T?T.render():j.render(de)}function J({fx:G=!0}={}){if(T){let g=[he.enabled,te.enabled,te.blur,te.taa,Q.enabled,p.enabled,h.enabled];try{he.enabled=!1,te.enabled=!0,Q.enabled=!0,p.enabled=!1,h.enabled=G,te.blur=!0,te.taa=!0,T.render(!0,0),te.blur=!1,te.taa=!1,h.enabled=!1,p.enabled=G,T.render(!0,1)}finally{[he.enabled,te.enabled,te.blur,te.taa,Q.enabled,p.enabled,h.enabled]=g,te.histOk=!1,Ve.snap=!0,q=!0}return}let w=[he.enabled,he.useRT,te.enabled,te.blur,Q.enabled,p.enabled,h.enabled];try{he.enabled=!1,he.useRT=!0,te.enabled=!0,Q.enabled=!0,te.blur=!0,p.enabled=h.enabled=G,j.render(1/60),te.blur=!1,p.enabled=h.enabled=!1,j.render(1/60)}finally{[he.enabled,he.useRT,te.enabled,te.blur,Q.enabled,p.enabled,h.enabled]=w,te.histOk=!1,Ve.snap=!0,q=!0}}let W=new Float32Array(4);function I(){return t.readRenderTargetPixels(Ve.sA,0,0,1,1,W),{exposure:W[0],lnLum:W[1]}}return{composer:j,dof:Q,lens:be,bloom:Ae,smaa:E,setSize:k,update:P,render:X,warm:J,motion:N,auto:O,trails:p,ao:h,resetMotion(){q=!0},snapExposure(){Ve.snap=!0},getExposure:I,cine:!!T,fx:T?T.fx:null,look:T?T.look:null,grade:T?T.grade:null,lensFrame:T?G=>T.lensFrame(G):()=>{},scrim:T?(G,w,g,_,V)=>T.scrim(G,w,g,_,V):()=>{},edge:T?(G,w,g,_)=>T.edge(G,w,g,_):()=>{},setDofHalf:T?G=>T.setDofHalf(G):()=>{},setQuality:T?G=>T.setQuality(G):()=>{},setPostQuality:T?G=>T.setQuality(G):()=>{},getQuality:()=>T?T.level:-1,get toneMerge(){return T?T.toneMerge:!1},set toneMerge(G){T&&(T.toneMerge=G)},get frame(){return T?T.frame:0},set frame(G){T&&(T.frame=G)},gpuTimes:T?()=>T.gpuTimes():()=>null}}var an=`
const mat3 cACI=mat3(.59719,.07600,.02840, .35458,.90834,.13383, .04823,.01566,.83777);
const mat3 cACO=mat3(1.60475,-.10208,-.00327, -.53108,1.10813,-.07276, -.07367,-.00605,1.07602);
vec3 cRRT(vec3 v){ vec3 a=v*(v+.0245786)-.000090537, b=v*(.983729*v+.4329510)+.238081; return a/b; }
// exposed scene-linear -> display-linear: a hair warm white balance, then ACES (Hill fit; three's ACESFilmic is this after its /0.6)
vec3 cineTone(vec3 c){ return clamp(cACO*cRRT(cACI*(c*vec3(1.025,1.,.96))),0.,1.); }
vec3 cineOETF(vec3 c){ c=max(c,0.); return mix(c*12.92, 1.055*pow(c,vec3(1./2.4))-.055, step(.0031308,c)); }
// display-encoded grade. Vibrance (rust ground and teal sky a touch richer, already-saturated plumes left alone),
// shadow toe lift (rich, not crushed; true black stays black), teal-leaning shadows, warm lifted highlights.
vec3 cineGrade(vec3 o){
  float l=dot(o,vec3(.2126,.7152,.0722));
  float mx=max(o.r,max(o.g,o.b)), mn=min(o.r,min(o.g,o.b)), s=(mx-mn)/max(mx,1e-4);
  o=max(mix(vec3(l),o,1.05+.14*(1.-s)),0.);
  vec3 u=1.-clamp(o,0.,1.); o+=.16*o*u*u*u*u;
  float sh=6.*l*(1.-l)*(1.-l)*(1.-l);
  o+=sh*vec3(-.010,.003,.012);
  o+=smoothstep(.5,1.,l)*vec3(.022,.008,-.014);
  return clamp(o,0.,1.);
}
float cH12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
// light temporal grain on display values (strongest in the mids, like film) + a 1/255 dither so dark gradients never band
vec3 cineGrain(vec3 o, vec2 fc, float t, float amt){
  float g=cH12(fc+fract(t*7.31)*vec2(97.,57.))-.5, l=dot(o,vec3(.299,.587,.114));
  return o+g*amt*(.35+2.4*l*(1.-l))+(cH12(fc*1.37+13.)-.5)/255.;
}
`,vl=new Set;function pl({THREE:e,renderer:t,cam:r,composer:s,scenePass:a,mbPass:c,dof:C,tonePass:x,smaa:L,bloom:v,FS_VERT:N,low:O=!1,hdr:p=h=>h}){let h=e.HalfFloatType,f=e.LinearFilter,U=(se=!0)=>{let ce=new e.WebGLRenderTarget(1,1,{type:h,depthBuffer:!1,minFilter:f,magFilter:f,generateMipmaps:!1});return se?p(ce):ce},j=new Et(null),ve=(se,ce)=>new e.ShaderMaterial({uniforms:ce,vertexShader:N,fragmentShader:se,depthTest:!1,depthWrite:!1}),he=(se,ce)=>{j.material=se,t.setRenderTarget(ce),j.render(t)},Y={flash:0,heat:0,heatAt:null,dirt:0,streak:1,streakAdd:0,bloom:0},D={bloom:.5,threshold:1,knee:.6,streakThr:6,streak:0,streakTint:new e.Color(.86,.92,1),vignette:.3,grain:.04,taaStill:.9,taaMove:.7},ne={expK:1,wr:1,wg:1,wb:1,contrast:1,saturation:1,lift:0,gamma:1,gain:1},te=[{aa:0,div:2,lv:3,streak:!1},{aa:1,div:2,lv:4,streak:!0},{aa:2,div:1,lv:5,streak:!0},{aa:3,div:1,lv:5,streak:!0}],Q=[.46,.3,.15,.06,.03],Ae=-1,Ce=te[3],Ve=!1,E=0,be=U(!1),T=!1;C.uniforms.uW={value:1};let Me=new e.ShaderMaterial({uniforms:C.uniforms,defines:{...C.materialBokeh.defines},vertexShader:N,depthTest:!1,depthWrite:!1,fragmentShader:$a.fragmentShader.replace("uniform float aspect;","uniform float aspect; uniform float uW;").replace(/gl_FragColor = col \/ 41\.0;\s*gl_FragColor\.a = 1\.0;/,"gl_FragColor = vec4( col.rgb / 41.0, clamp( dofblur.x * 0.4 * uW / 1.5, 0.0, 1.0 ) );")}),R=new e.ShaderMaterial({uniforms:{tSharp:{value:null},tBlur:{value:null}},vertexShader:N,depthTest:!1,depthWrite:!1,fragmentShader:"uniform sampler2D tSharp, tBlur; varying vec2 vUv; void main(){ vec4 b = texture2D(tBlur, vUv); gl_FragColor = vec4(mix(texture2D(tSharp, vUv).rgb, b.rgb, b.a), 1.); }"}),le=U(),ke=[],Qe=[],pe=[U(),U()];for(let se=0;se<5;se++)ke.push(U()),Qe.push(U());let Ue=ve(`
    uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThr, uKnee; varying vec2 vUv;
    ${on}
    vec3 tap(vec2 o){ return san(texture2D(tSrc,vUv+o*uTexel).rgb); }
    float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
    void main(){
      vec3 a=tap(vec2(-1,-1)), b=tap(vec2(1,-1)), c=tap(vec2(-1,1)), e=tap(vec2(1,1));
      float wa=1./(1.+lum(a)), wb=1./(1.+lum(b)), wc=1./(1.+lum(c)), we=1./(1.+lum(e));   // Karis average: no fireflies
      vec3 m=(a*wa+b*wb+c*wc+e*we)/(wa+wb+wc+we);
      float l=lum(m), s=clamp(l-uThr+uKnee,0.,2.*uKnee); s=s*s/(4.*uKnee+1e-5);
      gl_FragColor=vec4(m*max(s,l-uThr)/max(l,1e-4),1.); }`,{tSrc:{value:null},uTexel:{value:new e.Vector2},uThr:{value:1},uKnee:{value:.6}}),De=ve(`
    uniform sampler2D tSrc; uniform vec2 uDir; varying vec2 vUv;
    void main(){
      vec3 c=texture2D(tSrc,vUv).rgb*.227027;
      c+=(texture2D(tSrc,vUv+uDir*1.3846154).rgb+texture2D(tSrc,vUv-uDir*1.3846154).rgb)*.3162162;
      c+=(texture2D(tSrc,vUv+uDir*3.2307692).rgb+texture2D(tSrc,vUv-uDir*3.2307692).rgb)*.0702703;
      gl_FragColor=vec4(c,1.); }`,{tSrc:{value:null},uDir:{value:new e.Vector2}}),Oe=ve(`
    uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThr; varying vec2 vUv;
    void main(){
      vec3 c=(texture2D(tSrc,vUv+vec2(-.5,-1.)*uTexel).rgb+texture2D(tSrc,vUv+vec2(.5,-1.)*uTexel).rgb
             +texture2D(tSrc,vUv+vec2(-.5,1.)*uTexel).rgb+texture2D(tSrc,vUv+vec2(.5,1.)*uTexel).rgb)*.25;
      float l=dot(c,vec3(.2126,.7152,.0722));
      gl_FragColor=vec4(c*max(l-uThr,0.)/max(l,1e-4),1.); }`,{tSrc:{value:null},uTexel:{value:new e.Vector2},uThr:{value:6}}),_e=ve(`
    uniform sampler2D tSrc; uniform float uStep; uniform float uTx; varying vec2 vUv;
    void main(){ vec3 c=texture2D(tSrc,vUv).rgb; float ws=1.;
      for(int i=1;i<=6;i++){ float w=exp(-float(i)*.42); vec2 o=vec2(float(i)*uStep*uTx,0.);
        c+=(texture2D(tSrc,vUv+o).rgb+texture2D(tSrc,vUv-o).rgb)*w; ws+=2.*w; }
      gl_FragColor=vec4(c/ws,1.); }`,{tSrc:{value:null},uStep:{value:1},uTx:{value:1}});c.mTaa=ve(`
    uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tHist; uniform mat4 invVP; uniform mat4 histVP; uniform vec2 res;
    uniform float valid, wStill, wMove; varying vec2 vUv;
    vec3 yc(vec3 c){ return vec3(dot(c,vec3(.25,.5,.25)), dot(c,vec3(.5,0.,-.5)), dot(c,vec3(-.25,.5,-.25))); }
    vec3 rgb(vec3 y){ return vec3(y.x+y.y-y.z, y.x+y.z, y.x-y.y-y.z); }
    ${on}
    vec3 histCR(vec2 uv){ // 5-tap Catmull-Rom: keeps static detail sharp under constant resampling
      vec2 sp=uv*res, tp=floor(sp-.5)+.5, f=sp-tp;
      vec2 w0=f*(-.5+f*(1.-.5*f)), w1=1.+f*f*(-2.5+1.5*f), w2=f*(.5+f*(2.-1.5*f)), w3=f*f*(-.5+.5*f);
      vec2 w12=w1+w2, t12=(tp+w2/w12)/res, t0=(tp-1.)/res, t3=(tp+2.)/res;
      vec3 s=texture2D(tHist,vec2(t12.x,t0.y)).rgb*(w12.x*w0.y)+texture2D(tHist,vec2(t0.x,t12.y)).rgb*(w0.x*w12.y)+texture2D(tHist,t12).rgb*(w12.x*w12.y)
            +texture2D(tHist,vec2(t3.x,t12.y)).rgb*(w3.x*w12.y)+texture2D(tHist,vec2(t12.x,t3.y)).rgb*(w12.x*w3.y);
      return max(s/(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y),vec3(0.)); }
    void main(){
      vec2 t=1./res; vec3 c=san(texture2D(tColor,vUv).rgb);
      if(valid<.5){ gl_FragColor=vec4(c,1.); return; }
      // 3x3 neighbourhood stats in YCoCg (tone-compressed so a hot plume pixel cannot widen the box) + nearest depth of the cross
      vec3 m1=vec3(0.), m2=vec3(0.); float d=1.;
      for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
        vec2 o=vec2(float(x),float(y))*t; vec3 s=san(texture2D(tColor,vUv+o).rgb); s=yc(s/(1.+dot(s,vec3(.2126,.7152,.0722))));
        m1+=s; m2+=s*s; if(x==0||y==0) d=min(d,texture2D(tDepth,vUv+o).x); }
      vec4 wp=invVP*vec4(vUv*2.-1.,d*2.-1.,1.); wp/=wp.w; vec4 pc=histVP*wp;
      vec2 puv=pc.xy/max(pc.w,1e-6)*.5+.5;
      if(pc.w<=1e-4 || any(lessThan(puv,vec2(0.))) || any(greaterThan(puv,vec2(1.)))){ gl_FragColor=vec4(c,1.); return; }
      vec3 h=histCR(puv); float hl=dot(h,vec3(.2126,.7152,.0722)); vec3 hy=yc(h/(1.+hl));
      vec3 mu=m1/9., sg=sqrt(max(m2/9.-mu*mu,0.));
      vec3 lo=mu-sg*1.1, hi=mu+sg*1.1;
      // clip toward the mean (variance clipping): stale history from moving objects / disocclusions is pulled in, not kept
      vec3 dv=hy-mu, ex=max(abs(dv)/max(hi-mu,vec3(1e-5)),vec3(1.)); hy=mu+dv/max(ex.x,max(ex.y,ex.z));
      h=rgb(hy); h=h/max(1.-dot(h,vec3(.2126,.7152,.0722)),1e-3);   // back to HDR (inverse of the compression)
      float mpx=length((vUv-puv)*res), w=mix(wStill,wMove,smoothstep(.5,6.,mpx));
      float wc=(1.-w)/(1.+dot(c,vec3(.2126,.7152,.0722))), wh=w/(1.+dot(h,vec3(.2126,.7152,.0722)));
      gl_FragColor=vec4(max((c*wc+h*wh)/(wc+wh),vec3(0.)),1.); }`,{tColor:{value:null},tDepth:{value:null},tHist:{value:null},invVP:{value:null},histVP:{value:null},res:{value:new e.Vector2(1,1)},valid:{value:0},wStill:{value:.9},wMove:{value:.7}}),c.direct=!0;let Ke=gl(e),de={tDiffuse:{value:null},tExp:{value:null},tB0:{value:Qe[0].texture},tB1:{value:Qe[1].texture},tB2:{value:Qe[2].texture},tB3:{value:Qe[3].texture},tB4:{value:Qe[4].texture},tS:{value:pe[1].texture},tDirt:{value:Ke},uBw:{value:new e.Vector4},uBw4:{value:0},uBloom:{value:.3},uStreak:{value:0},uSTint:{value:D.streakTint},uFlash:{value:0},uDirt:{value:0},uDial:{value:0},uExpK:{value:1},uWB:{value:new e.Vector3(1,1,1)},uCon:{value:1},uSat:{value:1},uLift:{value:0},uGam:{value:1},uGain:{value:1}},q=`uniform sampler2D tDiffuse, tExp, tB0, tB1, tB2, tB3, tB4, tS, tDirt; uniform vec4 uBw; uniform float uBw4, uBloom, uStreak, uFlash, uDirt; uniform vec3 uSTint;
    uniform float uDial, uExpK, uCon, uSat, uLift, uGam, uGain; uniform vec3 uWB;`,S=`
    ${on}
    // dial grade on display values: lift raises the blacks, gain scales, uGam = 1/gamma, contrast about mid grey, then saturation
    vec3 dialGrade(vec3 o){
      o=max((o+uLift*(1.-o))*uGain,0.);
      o=pow(o,vec3(uGam));
      o=max((o-.46)*uCon+.46,0.);
      float l=dot(o,vec3(.2126,.7152,.0722)); o=max(mix(vec3(l),o,uSat),0.);
      return clamp(o,0.,1.); }
    vec3 toneAt(vec2 uv){
      vec3 c=san(texture2D(tDiffuse,uv).rgb);
      vec3 b=texture2D(tB0,uv).rgb*uBw.x+texture2D(tB1,uv).rgb*uBw.y+texture2D(tB2,uv).rgb*uBw.z+texture2D(tB3,uv).rgb*uBw.w+texture2D(tB4,uv).rgb*uBw4;
      float f2=uFlash*uFlash;
      c+=b*(uBloom+2.5*uFlash);                                       // the flash is the lens flooding: bloom swells first
      c+=texture2D(tS,uv).rgb*uSTint*uStreak;
      if(uDirt>0.) c+=texture2D(tDirt,uv).rgb*(texture2D(tB2,uv).rgb*.3+texture2D(tB3,uv).rgb+texture2D(tB4,uv).rgb)*uDirt*1.6;
      c+=f2*vec3(1.,.72,.5)*.9;                                       // warm wash in HDR: the tone curve rolls it to cream, never flat orange
      float e=texture2D(tExp,vec2(.5)).r*(1.+1.6*f2);
      if(uDial>.5){ e*=uExpK; c*=uWB; }                              // dial exposure and white balance (scene linear)
      vec3 o=cineGrade(cineOETF(cineTone(c*e/.6)));
      if(uDial>.5) o=dialGrade(o);
      return o; }`;x.mTone=ve(`
    ${q}
    varying vec2 vUv;
    ${an}
    ${S}
    void main(){ gl_FragColor=vec4(toneAt(vUv),1.); }`,de);let k={tDiffuse:{value:null},res:{value:new e.Vector2(1,1)},time:{value:0},grain:{value:D.grain},vig:{value:D.vignette},heat:{value:0},heatAt:{value:new e.Vector2(.5,.5)},heatLocal:{value:0},fxaa:{value:0},scrim:{value:new e.Vector4(.5,.5,1,1)},scrimK:{value:0},edgeC:{value:new e.Vector3},edgeK:{value:0},edgeH:{value:.3},edgeG:{value:0}},P="uniform vec4 scrim; uniform vec3 edgeC; uniform float time, grain, vig, scrimK, edgeK, edgeH, edgeG;",X=`
    float vh(vec2 p){ return cH12(p*1.17+.31); }
    vec3 lensFinish(vec3 col){
      vec2 c=vUv-.5; float r2=dot(c,c);
      col*=mix(1.,smoothstep(.75,.12,r2*1.6),vig);
      if(scrimK>0.){ vec2 q=(vUv-scrim.xy)/scrim.zw; col*=1.-scrimK*exp(-dot(q,q)); } // a printer's burn under the copy, never a box
      float ey=vUv.y/edgeH;
      col+=edgeG*vec3(1.,.6,.32)*exp(-(ey-.8)*(ey-.8)*2.5);                   // warm haze rising off the bottom of the frame, just above the fade
      col=clamp(cineGrain(col,gl_FragCoord.xy,time,grain),0.,1.);
      if(edgeK>0.){ float m=1.-smoothstep(0.,1.,ey); col=mix(col,edgeC,edgeK*m*m*(3.-2.*m)); } // after the grain: the last rows are the next section's colour exactly
      return col; }`,J=ve(`
    uniform sampler2D tDiffuse; uniform vec2 res, heatAt; uniform float heat, heatLocal, fxaa; ${P} varying vec2 vUv;
    ${an}
    ${X}
    float vn(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(vh(i),vh(i+vec2(1,0)),f.x),mix(vh(i+vec2(0,1)),vh(i+vec2(1,1)),f.x),f.y); }
    float lu(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
    vec3 fx3(vec2 uv){ // FXAA (console variant): 5 taps, edge-directed blur, rejects when it leaves the local range
      vec2 px=1./res; vec3 nw=texture2D(tDiffuse,uv+vec2(-.5,-.5)*px).rgb, ne=texture2D(tDiffuse,uv+vec2(.5,-.5)*px).rgb,
        sw=texture2D(tDiffuse,uv+vec2(-.5,.5)*px).rgb, se=texture2D(tDiffuse,uv+vec2(.5,.5)*px).rgb, m=texture2D(tDiffuse,uv).rgb;
      float a=lu(nw), b=lu(ne), c=lu(sw), d=lu(se), l=lu(m), lmin=min(l,min(min(a,b),min(c,d))), lmax=max(l,max(max(a,b),max(c,d)));
      if(lmax-lmin<max(.0312,lmax*.125)) return m;
      vec2 dir=vec2(-((a+b)-(c+d)),(a+c)-(b+d));
      float rd=max((a+b+c+d)*.03125,1./128.); dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+rd),-8.,8.)*px;
      vec3 A=.5*(texture2D(tDiffuse,uv-dir*.1667).rgb+texture2D(tDiffuse,uv+dir*.1667).rgb);
      vec3 B=A*.5+.25*(texture2D(tDiffuse,uv-dir*.5).rgb+texture2D(tDiffuse,uv+dir*.5).rgb);
      float lb=lu(B); return (lb<lmin||lb>lmax) ? A : B; }
    void main(){
      vec2 uv=vUv;
      if(heat>0.){ // refraction through hot air: two octaves of drifting noise, rising; entry = edge weighted, local = around heatAt
        float asp=res.x/res.y; vec2 q=vec2(uv.x*asp,uv.y);
        vec2 n=vec2(vn(q*6.+vec2(0.,-time*1.6)),vn(q*6.+vec2(5.2,3.-time*1.3)))-.5;
        n+=.5*(vec2(vn(q*15.+vec2(1.,-time*3.1)),vn(q*15.+vec2(9.,-time*2.7)))-.5);
        vec2 dq=(uv-heatAt)*vec2(asp,1.);
        float w=heatLocal>.5 ? exp(-dot(dq,dq)*30.)*smoothstep(-.06,.06,uv.y-heatAt.y) : .3+.7*smoothstep(.15,.75,length((uv-.5)*vec2(asp,1.)));
        uv+=n*heat*w*vec2(.0035,.006); }
      vec3 col=fxaa>.5 ? fx3(uv) : texture2D(tDiffuse,uv).rgb;
      gl_FragColor=vec4(lensFinish(col),1.); }`,k),W=new URLSearchParams(location.search).get("tonemerge")!=="0";x.mMerge=ve(`
    ${q} ${P} varying vec2 vUv;
    ${an}
    ${S}
    ${X}
    void main(){ gl_FragColor=vec4(lensFinish(toneAt(vUv)),1.); }`,Object.assign({},k,de)),x.merge=!1;let I=1,G=1,w=1,g=1;function _(){I=s.renderTarget1.width,G=s.renderTarget1.height,k.res.value.set(I,G),w=Math.max(1,I>>Ce.div),g=Math.max(1,G>>Ce.div),be.setSize(Math.max(1,I>>1),Math.max(1,G>>1)),le.setSize(w,g),Ue.uniforms.uTexel.value.set(.5*(1<<Ce.div)/I,.5*(1<<Ce.div)/G);let se=w,ce=g;for(let u=0;u<5;u++){let A=Math.max(1,u?se>>1:se),M=Math.max(1,u?ce>>1:ce);ke[u].setSize(A,M),Qe[u].setSize(A,M),se=A,ce=M}let at=Math.max(1,w>>1),rt=Math.max(1,g>>2);pe[0].setSize(at,rt),pe[1].setSize(at,rt),Oe.uniforms.uTexel.value.set(1/w,1/g);let nt=0;for(let u=0;u<Ce.lv;u++)nt+=Q[u];let He=u=>u<Ce.lv?Q[u]/nt:0;de.uBw.value.set(He(0),He(1),He(2),He(3)),de.uBw4.value=He(4),c.histOk=!1}function V(se){Ve=!0,se=Math.max(0,Math.min(3,Math.round(+se||0))),se!==Ae&&(Ae=se,Ce=te[se],Pt.level=se,_(),Ce.aa!==3&&c.hist&&(c.hist.forEach(ce=>ce.dispose()),c.hist=null,c.histOk=!1))}let $=t.getContext(),ee=$.getExtension&&$.getExtension("EXT_disjoint_timer_query_webgl2"),ge={},Se=[],xe=!1,ze=se=>{if(!xe||!ee)return null;let ce=$.createQuery();return $.beginQuery(ee.TIME_ELAPSED_EXT,ce),[se,ce]},me=se=>{se&&($.endQuery(ee.TIME_ELAPSED_EXT),Se.push(se))};function tt(){if(!ee||!Se.length)return;let se=$.getParameter(ee.GPU_DISJOINT_EXT);for(let ce=Se.length-1;ce>=0;ce--){let[at,rt]=Se[ce];if($.getQueryParameter(rt,$.QUERY_RESULT_AVAILABLE)){if(!se){let nt=$.getQueryParameter(rt,$.QUERY_RESULT)/1e6;ge[at]=ge[at]==null?nt:ge[at]*.9+nt*.1}$.deleteQuery(rt),Se.splice(ce,1)}}}let ut=()=>s.renderTarget1,ot=()=>s.renderTarget2,bt=se=>se===ut().texture?ot():ut(),Ot={texture:null},Dt=(se,ce)=>{let at=1,rt=0;for(;se>0;)at/=ce,rt+=at*(se%ce),se=Math.floor(se/ce);return rt};function Nt(se){if(!se){a.jx=a.jy=0;return}let ce=E%8+1;a.jx=Dt(ce,2)-.5,a.jy=Dt(ce,3)-.5}function Ut(se=!1,ce=0){Ae<0&&(V(O?1:3),Ve=!1),E++,tt();let at=t,rt=se?ce?{aa:1,lv:5,streak:!0}:{aa:2,lv:5,streak:!0}:Ce,nt=ze("scene");a.enabled&&(a.useRT=!0,a.render(at)),me(nt);let He=a.rt.texture;if(nt=ze("hdrfx"),c.enabled){let oe=c.mTaa.uniforms;oe.wStill.value=D.taaStill,oe.wMove.value=D.taaMove,c.render(at,ut()),He=c.outTex||ut().texture}if(me(nt),nt=ze("dof"),C.enabled){let oe=C.uniforms,Z=bt(He);oe.tColor.value=He,oe.tDepth.value=a.rt.depthTexture,oe.nearClip.value=r.near,oe.farClip.value=r.far,(T||se)&&(oe.uW.value=I,he(Me,be),R.uniforms.tSharp.value=He,R.uniforms.tBlur.value=be.texture,he(R,Z)),(!T||se)&&(at.setRenderTarget(Z),C.fsQuad.render(at)),He=Z.texture}me(nt),nt=ze("bloom"),Ue.uniforms.tSrc.value=He,Ue.uniforms.uThr.value=D.threshold,Ue.uniforms.uKnee.value=D.knee,he(Ue,le);for(let oe=0;oe<rt.lv;oe++){let Z=ke[oe].width,H=ke[oe].height;De.uniforms.tSrc.value=oe?Qe[oe-1].texture:le.texture,De.uniforms.uDir.value.set(1/Z,0),he(De,ke[oe]),De.uniforms.tSrc.value=ke[oe].texture,De.uniforms.uDir.value.set(0,1/H),he(De,Qe[oe])}let u=D.streak+Y.streakAdd,A=rt.streak&&(se||Y.streak>0&&u>0);if(A){Oe.uniforms.tSrc.value=le.texture,Oe.uniforms.uThr.value=Math.max(0,D.streakThr-D.threshold),he(Oe,pe[1]);let oe=1/pe[0].width;_e.uniforms.uTx.value=oe,_e.uniforms.tSrc.value=pe[1].texture,_e.uniforms.uStep.value=1,he(_e,pe[0]),_e.uniforms.tSrc.value=pe[0].texture,_e.uniforms.uStep.value=4,he(_e,pe[1]),_e.uniforms.tSrc.value=pe[1].texture,_e.uniforms.uStep.value=16,he(_e,pe[0]),de.tS.value=pe[0].texture}me(nt);let M=se?.5:Math.max(0,Y.heat),b=W&&!se&&M<=0&&(rt.aa===0||rt.aa===3);k.time.value=Pt.time,k.fxaa.value=rt.aa===1?1:0,k.grain.value=D.grain,k.vig.value=D.vignette,k.heat.value=M,Y.heatAt?(k.heatAt.value.set(Y.heatAt[0],Y.heatAt[1]),k.heatLocal.value=1):k.heatLocal.value=0,nt=ze("tone");let d=v.strength;de.uBloom.value=D.bloom*d*(1+Y.bloom),de.uStreak.value=A?u*Y.streak:0,de.uFlash.value=se?.5:Math.min(1,Math.max(0,Y.flash)),de.uDirt.value=se?1:Math.max(0,Y.dirt);let F=ne,m=F.expK!==1||F.wr!==1||F.wg!==1||F.wb!==1||F.contrast!==1||F.saturation!==1||F.lift!==0||F.gamma!==1||F.gain!==1;de.uDial.value=m?1:0,m&&(de.uExpK.value=F.expK,de.uWB.value.set(F.wr,F.wg,F.wb),de.uCon.value=F.contrast,de.uSat.value=F.saturation,de.uLift.value=F.lift,de.uGam.value=1/Math.max(.05,F.gamma),de.uGain.value=F.gain),x.merge=b;let K=bt(He);if(Ot.texture=He,x.render(at,K,Ot),He=K.texture,me(nt),!b){if(nt=ze("aa"),rt.aa===2){let oe=bt(He);L.renderToScreen=!1,L.render(at,oe,K),He=oe.texture}me(nt),nt=ze("lens"),k.tDiffuse.value=He,he(J,null),se&&he(x.mMerge,null),me(nt)}}let Pt={fx:Y,look:D,grade:ne,level:Ae,time:0,taaOn:()=>Ae<0?!O:Ce.aa===3,get toneMerge(){return W},set toneMerge(se){W=!!se},get frame(){return E},set frame(se){E=se|0},jitter:Nt,render:Ut,setSize:_,setQuality:V,setDofHalf(se){T=!!se},profile(se=!0){return xe=!!se&&!!ee,xe},scrim(se,ce,at,rt,nt){k.scrim.value.set(se,ce,Math.max(.001,at),Math.max(.001,rt)),k.scrimK.value=Math.max(0,nt)},edge(se,ce,at,rt){k.edgeK.value=Math.max(0,Math.min(1,se)),k.edgeC.value.set(ce[0],ce[1],ce[2]),k.edgeH.value=Math.max(.05,at),k.edgeG.value=Math.max(0,rt)},lensFrame({entry:se=-1,gR:ce=-1,plume:at=null}={}){let rt=(K,oe,Z)=>{let H=Math.min(1,Math.max(0,(Z-K)/(oe-K)));return H*H*(3-2*H)},nt=(K,oe,Z)=>Math.exp(-(((K-oe)/Z)**2)),He=se>0&&se<1?1:0,u=se,A=He*.9*rt(.05,.22,u)*(1-rt(.42,.62,u)),M=He*.85*nt(u,.3,.045),b=He*.7*rt(.16,.3,u)*(1-rt(.3,.52,u)),d=He*.6*rt(.1,.3,u)*(1-rt(.3,.55,u)),F=ce>=.78?rt(.79,.83,ce):0,m=ce>=.78?.25*nt(ce,.835,.012):0;Y.heat=Math.max(A,at?.55*F:0),Y.heatAt=A>=.55*F||!at?null:[at[0],at[1]],Y.flash=Math.max(M,m),Y.dirt=Math.max(b,.45*F),Y.bloom=Math.max(d,.25*F),Y.streak=1+.3*F,Y.streakAdd=.3*F},gpuTimes(){xe=!!ee;let se={},ce=0;for(let at in ge)se[at]=+ge[at].toFixed(3),ce+=ge[at];return se.total=+ce.toFixed(3),se.supported=!!ee,se}};return _(),vl.add(Pt),Pt}function gl(e){if(typeof document>"u")return null;let t=document.createElement("canvas");t.width=512,t.height=288;let r=t.getContext("2d"),s=7,a=()=>(s=s*16807%2147483647)/2147483647;r.fillStyle="#000",r.fillRect(0,0,512,288),r.globalCompositeOperation="lighter";for(let C=0;C<90;C++){let x=a()*512,L=a()*288,v=3+a()*a()*46,N=.03+a()*.09,O=r.createRadialGradient(x,L,0,x,L,v);O.addColorStop(0,`rgba(255,238,214,${N})`),O.addColorStop(.6,`rgba(255,232,206,${N*.45})`),O.addColorStop(1,"rgba(0,0,0,0)"),r.fillStyle=O,r.beginPath(),r.arc(x,L,v,0,6.2832),r.fill()}r.lineWidth=2;for(let C=0;C<7;C++){let x=a()*512,L=a()*288,v=14+a()*30,N=.05+a()*.05;r.strokeStyle=`rgba(255,236,220,${N})`,r.beginPath();for(let O=0;O<=6;O++){let p=O/6*6.2832+.3;r[O?"lineTo":"moveTo"](x+v*Math.cos(p),L+v*Math.sin(p))}r.stroke()}let c=new e.CanvasTexture(t);return c.colorSpace=e.NoColorSpace,c}var xl=Math.log2(512),bl=e=>()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},rr=`
uniform sampler2D tNz;
float nzFb(vec2 p){ return textureLod(tNz, p * ${(1/32).toFixed(8)}, 0.).r; }
float nzFbm(vec2 p, float fw){ return textureLod(tNz, p * ${(1/32).toFixed(8)}, clamp(log2(max(fw, 1e-6) * 16.) + .5, 0., ${xl-1}.)).g; }`,ar=null;function ks(e){if(ar&&ar.THREE===e)return ar.tex;let t=512,r=5,s=new Float32Array(t*t*2),a=new Float32Array(t*t),c=new Float32Array(t*t);for(let O=0;O<r;O++){let p=32<<O,h=bl(1009+O*7919),f=new Float32Array(p*p);for(let Y=0;Y<f.length;Y++)f[Y]=h();let U=.31+O*.43,j=.5**(O+1),ve=O<4?a:c,he=1/16*(1<<O);for(let Y=0;Y<t;Y++){let D=(Y+.5)*he+U,ne=Math.floor(D),te=D-ne,Q=te*te*(3-2*te),Ae=ne%p*p,Ce=(ne+1)%p*p;for(let Ve=0;Ve<t;Ve++){let E=(Ve+.5)*he+U,be=Math.floor(E),T=E-be,Me=T*T*(3-2*T),R=be%p,le=(be+1)%p,ke=f[Ae+R],Qe=f[Ae+le],pe=f[Ce+R],Ue=f[Ce+le],De=ke+(Qe-ke)*Me,Oe=pe+(Ue-pe)*Me;ve[Y*t+Ve]+=j*(De+(Oe-De)*Q)}}}for(let O=0;O<t*t;O++)s[O*2]=a[O],s[O*2+1]=a[O]+c[O];let C=e.DataUtils.toHalfFloat,x=[],L=s,v=t;for(;;){let O=new Uint16Array(v*v*2);for(let f=0;f<O.length;f++)O[f]=C(L[f]);if(x.push({data:O,width:v,height:v}),v===1)break;let p=v>>1,h=new Float32Array(p*p*2);for(let f=0;f<p;f++)for(let U=0;U<p;U++)for(let j=0;j<2;j++){let ve=(2*f*v+2*U)*2+j;h[(f*p+U)*2+j]=(L[ve]+L[ve+2]+L[ve+v*2]+L[ve+v*2+2])*.25}L=h,v=p}let N=new e.DataTexture(x[0].data,t,t,e.RGFormat,e.HalfFloatType);return N.mipmaps=x,N.generateMipmaps=!1,N.wrapS=N.wrapT=e.RepeatWrapping,N.minFilter=e.LinearMipmapLinearFilter,N.magFilter=e.LinearFilter,N.needsUpdate=!0,N.name="film-noise",ar={THREE:e,tex:N},N}var qo=7e3,wl=[-1,.22,-.55];function Ca(e,t,r){let s=e*Math.PI/180,a=t*Math.PI/180;return new r(Math.cos(a)*Math.cos(s),Math.sin(a),-Math.cos(a)*Math.sin(s))}function yl(e,t,r){let s=e.Vector3,a=Ca(266.40499,-28.93617,s),c=Ca(192.85948,27.12825,s),C=new s().crossVectors(c,a),x=t.clone().normalize(),L=r.clone().sub(x.clone().multiplyScalar(r.dot(x))).normalize(),v=new s().crossVectors(L,x),N=new e.Matrix4().makeBasis(a,C,c),p=new e.Matrix4().makeBasis(x,v,L).multiply(N.transpose());return new e.Quaternion().setFromRotationMatrix(p)}function Ml(e){let t=e.Vector3,r=new t(...wl).normalize(),s=new t(0,1,0).addScaledVector(r,-r.y).normalize(),a=new t().crossVectors(r,s).normalize(),c=30*Math.PI/180,C=72*Math.PI/180,x=a.clone().multiplyScalar(Math.cos(c)).addScaledVector(s,Math.sin(c)),L=new t().crossVectors(r,x).normalize(),v=r.clone().multiplyScalar(Math.cos(C)).addScaledVector(x,Math.sin(C));return yl(e,v,L)}var Sl=`
attribute float aMag; attribute float aBV;
uniform float uPx; uniform float uGain;
varying vec3 vCol; varying float vI;
vec3 bb(float T){ // T in kelvin, returns sRGB 0..1
  float t = clamp(T, 1500., 15000.) / 100.;
  float r = t <= 66. ? 1. : clamp(1.292936 * pow(t - 60., -0.1332047), 0., 1.);
  float g = t <= 66. ? clamp(0.390082 * log(t) - 0.631841, 0., 1.) : clamp(1.129891 * pow(t - 60., -0.0755148), 0., 1.);
  float b = t >= 66. ? 1. : (t <= 19. ? 0. : clamp(0.543207 * log(t - 10.) - 1.196254, 0., 1.));
  return vec3(r, g, b);
}
void main(){
  float bv = clamp(aBV, -0.4, 2.0);
  float T = 4600. * (1. / (0.92 * bv + 1.7) + 1. / (0.92 * bv + 0.62));
  vec3 c = bb(T);
  c = mix(vec3(dot(c, vec3(0.299, 0.587, 0.114))), c, 0.72); // subtle saturation, like a real exposure
  c = pow(c, vec3(2.2));                                    // to linear
  c /= max(max(c.r, max(c.g, c.b)), 1e-3);
  // brightness: compressed magnitude scale so faint stars stay dim but visible, bright ones bloom
  float I = 0.42 * pow(10., -0.4 * 0.62 * (aMag - 6.8));
  vI = clamp(I, 0., 5.);
  vCol = c;
  // size: faint = 1px, brightest few hundred (mag < ~3.5) clearly bigger
  float s = 1. + 4.2 * pow(clamp((5.2 - aMag) / 6.6, 0., 1.), 1.5);
  gl_PointSize = s * uPx;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`,Al=`
uniform float uGain; varying vec3 vCol; varying float vI;
void main(){
  float d = length(gl_PointCoord - 0.5) * 2.;
  float core = 1. - smoothstep(0., 1., d);     // round falloff (same curve as before, written with ordered edges)
  float a = core * core;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vCol * vI * a * uGain, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,Cl="varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",Dl=`
uniform sampler2D map; uniform vec3 gc; uniform vec3 gy; uniform vec3 ngp; uniform float uInt; uniform float uSat; uniform vec2 uTexel;
varying vec3 vDir;
void main(){
  vec3 d = normalize(vDir);                         // equatorial direction (sphere is in sky-local space)
  float l = atan(dot(d, gy), dot(d, gc));            // galactic longitude
  float b = asin(clamp(dot(d, ngp), -1., 1.));       // galactic latitude
  vec2 uv = vec2(0.5 - l / 6.28318530718, 0.5 + b / 3.14159265359);
  // 5-tap soften (the panorama is magnified ~2x at 1440px wide); sampler decodes sRGB to linear
  vec2 e = uTexel * 1.2;
  vec3 c = (texture2D(map, uv).rgb * 2. + texture2D(map, uv + vec2(e.x, 0.)).rgb + texture2D(map, uv - vec2(e.x, 0.)).rgb
          + texture2D(map, uv + vec2(0., e.y)).rgb + texture2D(map, uv - vec2(0., e.y)).rgb) / 6.;
  float y = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(y), c, uSat);                         // slightly desaturated
  c = pow(c, vec3(1.15)) * uInt;                     // gentle toe so the dark sky stays dark
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,zl=Sl.replace("gl_PointSize = s * uPx;","float ps = s * uPx, pw = max(ps, 2.2); vI *= (ps * ps) / (pw * pw) * 1.25; gl_PointSize = pw;"),Pl=Al.replace(`float core = 1. - smoothstep(0., 1., d);     // round falloff (same curve as before, written with ordered edges)
  float a = core * core;`,"float a = exp(-d * d * 4.5);"),Ll=`
attribute float aI; uniform float uPx; varying float vI;
void main(){ vI = aI; gl_PointSize = 2.0 * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,kl=`
varying float vI;
void main(){ float d = length(gl_PointCoord - 0.5) * 2.; float a = exp(-d * d * 3.); if (a < 0.01) discard;
  gl_FragColor = vec4(vec3(1., 0.93, 0.86) * vI * a, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;async function Fs({THREE:e,scene:t,starsUrl:r,milkyUrl:s,rotation:a=null,milkyWay:c=!0,milkyWayIntensity:C=.3,starGain:x=1,pixelRatio:L=null}={}){C*=1.7;let N=e.Vector3,O=new e.Group;O.name="sky",O.frustumCulled=!1,a&&a.isQuaternion?O.quaternion.copy(a):a&&a.isEuler?O.setRotationFromEuler(a):Array.isArray(a)?O.rotation.set(a[0],a[1],a[2]):O.quaternion.copy(Ml(e));let p=await(await fetch(r)).arrayBuffer(),h=new Float32Array(p),f=h.length/5,U=new Float32Array(f*3),j=new Float32Array(f),ve=new Float32Array(f);for(let Q=0;Q<f;Q++)U[Q*3]=h[Q*5]*qo,U[Q*3+1]=h[Q*5+1]*qo,U[Q*3+2]=h[Q*5+2]*qo,j[Q]=h[Q*5+3],ve[Q]=h[Q*5+4];let he=new e.BufferGeometry;he.setAttribute("position",new e.BufferAttribute(U,3)),he.setAttribute("aMag",new e.BufferAttribute(j,1)),he.setAttribute("aBV",new e.BufferAttribute(ve,1));let Y=new e.ShaderMaterial({vertexShader:zl,fragmentShader:Pl,uniforms:{uPx:{value:L||Math.min(window.devicePixelRatio||1,2)},uGain:{value:x}},transparent:!0,blending:e.AdditiveBlending,depthWrite:!1,depthTest:!0,fog:!1}),D=new e.Points(he,Y);D.frustumCulled=!1,D.renderOrder=-9,D.name="sky-stars",O.add(D);{let Q=Ca(192.85948,27.12825,N),Ae=26e3,Ce=new Float32Array(Ae*3),Ve=new Float32Array(Ae),E=new N,be=99,T=()=>(be=be*16807%2147483647)/2147483647;for(let le=0,ke=0;le<Ae;ke++){E.set(T()*2-1,T()*2-1,T()*2-1);let Qe=E.length();if(Qe>1||Qe<.05)continue;E.divideScalar(Qe);let pe=Math.abs(E.dot(Q));T()>.12+.88*Math.exp(-pe*pe/.02)||(Ce[le*3]=E.x*qo*.995,Ce[le*3+1]=E.y*qo*.995,Ce[le*3+2]=E.z*qo*.995,Ve[le]=.035+.11*Math.pow(T(),3),le++)}let Me=new e.BufferGeometry;Me.setAttribute("position",new e.BufferAttribute(Ce,3)),Me.setAttribute("aI",new e.BufferAttribute(Ve,1));let R=new e.Points(Me,new e.ShaderMaterial({vertexShader:Ll,fragmentShader:kl,uniforms:{uPx:Y.uniforms.uPx},transparent:!0,blending:e.AdditiveBlending,depthWrite:!1,depthTest:!0,fog:!1}));R.frustumCulled=!1,R.renderOrder=-9,R.name="sky-starhaze",O.add(R)}let ne=null;if(c){let Q=await Do(e,s,{flipY:!0}).catch(()=>null);if(Q){Q.colorSpace=e.SRGBColorSpace,Q.anisotropy=4,Q.wrapS=e.RepeatWrapping;let Ae=Ca(192.85948,27.12825,N),Ce=Ca(266.40499,-28.93617,N),Ve=new N().crossVectors(Ae,Ce),E=new e.ShaderMaterial({vertexShader:Cl,fragmentShader:Dl,side:e.BackSide,uniforms:{map:{value:Q},gc:{value:Ce},gy:{value:Ve},ngp:{value:Ae},uInt:{value:C},uSat:{value:.8},uTexel:{value:new e.Vector2(1/Q.image.width,1/Q.image.height)}},depthWrite:!1,depthTest:!1,fog:!1});ne=new e.Mesh(new e.SphereGeometry(qo*.99,64,32),E),ne.frustumCulled=!1,ne.renderOrder=-10,ne.name="sky-milkyway",O.add(ne)}}return t.add(O),{group:O,stars:D,milkyWay:ne,update:Q=>{O.position.copy(Q)},starCount:f,starMaterial:Y}}var Fl=`
vec3 marsSky(vec3 d, vec3 s, float k){
  float se = s.y, ca = dot(d, s), h = max(d.y, 0.), fw = max(ca, 0.);
  float day = smoothstep(-0.10, 0.12, se), twi = smoothstep(-0.32, 0.0, se);
  vec3 zen = vec3(0.34, 0.205, 0.13), hor = vec3(0.90, 0.62, 0.40);
  vec3 c = mix(hor, zen, smoothstep(0., 1., pow(h, 0.42)));
  c *= 0.68 + 0.55 * pow(fw, 4.) + 0.4 * pow(fw, 30.);                         // broad dusty forward lobe
  c *= mix(0.38 + 0.62 * smoothstep(-0.7, 0.7, ca), 1., smoothstep(0.08, 0.45, se)); // low sun: the far side of the sky goes first
  c *= mix(0.11 * twi, 1., day);
  c *= 0.75 + 0.25 * smoothstep(-0.3, 0.6, se);
  float aur = pow(fw, 90.) * 2.2 + pow(fw, 16.) * 0.45 + pow(fw, 5.) * 0.08;    // blue aureole
  c += vec3(0.30, 0.50, 0.98) * aur * twi * mix(0.95, 0.30, day) * (1. - 0.5 * smoothstep(0.3, 0.9, h));
  c += vec3(0.0022, 0.0028, 0.0055);                                             // night: deep blue black
  c *= mix(pow(k, 2.6), pow(k, 0.6), exp(-h * 7.));                              // thin air: zenith goes black first, a limb band hangs on
  return c;
}
float marsSunDisc(vec3 d, vec3 s){ return smoothstep(0.999992, 0.999996, dot(d, s)) + 0.04 * pow(max(dot(d, s), 0.), 3000.); }
`,Os=e=>`
float ah(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
float ah3(vec3 p){ p = fract(p * 0.3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float an(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(ah(i), ah(i + vec2(1, 0)), f.x), mix(ah(i + vec2(0, 1)), ah(i + vec2(1, 1)), f.x), f.y); }
// fbm with each octave faded to its mean as it nears the pixel footprint (fw = footprint in units of the base octave): no shimmer
${e?`${rr}
// the mip chain fades the finer octaves with the footprint; the base octave fades on the original smoothstep
float afbm(vec2 p, float fw){ return mix(.484, nzFbm(p, fw), 1. - smoothstep(.25, .6, fw)); }`:"float afbm(vec2 p, float fw){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ float k = 1. - smoothstep(.25, .6, fw); v += a * mix(.5, an(p), k); p = p * 2.03 + 17.1; fw *= 2.03; a *= .5; } return v; }"}
`,Ol=`
const vec2 JC = vec2(6000., 6500.); const float JR = 22500.;
const vec2 JA = vec2(-14900., -1600.); const vec2 JAX = vec2(0.992, 0.123);   // delta apex at the inlet, fan axis toward the colony
float rimCrest(float az){ return 640. + 160. * sin(az * 3. + 1.) + 90. * sin(az * 7. + 2.3) - 520. * exp(-((az + 2.77) / 0.09) * ((az + 2.77) / 0.09)); }
// one crater field: one candidate per cell of size sc (kept where its hash is over thr). A crater centre sits .2 to .8 into its cell and a crater reaches .3 from it, so only
// the 2 x 2 cells nearest p can touch it (the old 3 x 3 sweep added the other five as exact zeros): same picture, 4 candidates in place of 9, no loop left to unroll
float craterAt(vec2 gi, vec2 gf, vec2 o, float sc, float thr){
  vec2 rn2 = vec2(ah(gi + o), ah(gi + o + 7.3));
  float rad = 0.08 + 0.22 * pow(ah(gi + o + 3.1), 2.), on = step(thr, ah(gi + o + 11.7));
  float d = length(o + rn2 * 0.6 + 0.2 - gf) / rad;
  return on * sc * rad * 0.07 * ((d < 1. ? (d * d - 1.) : 0.) + 0.25 * exp(-((d - 1.) / 0.18) * ((d - 1.) / 0.18)));
}
float craters(vec2 p, float sc, float thr, float fw){
  vec2 g = p / sc, gi = floor(g), gf = fract(g), o = vec2(gf.x < .5 ? -1. : 0., gf.y < .5 ? -1. : 0.);
  return (craterAt(gi, gf, o, sc, thr) + craterAt(gi, gf, o + vec2(1., 0.), sc, thr) + craterAt(gi, gf, o + vec2(0., 1.), sc, thr) + craterAt(gi, gf, o + vec2(1., 1.), sc, thr))
    * (1. - smoothstep(0.3, 0.9, fw / sc * 4.));
}
float jezH(vec2 p, float fw, out vec3 alb){
  vec2 q = p - JC; float r = length(q) / JR, az = atan(q.y, q.x);
  float n1 = afbm(p / 7000., fw / 7000.), n2 = afbm(p / 900. + 3., fw / 900.);
  float rn = r + (n1 - 0.5) * 0.10;
  float crest = rimCrest(az);
  float h = rn < 1. ? mix(0., crest, pow(smoothstep(0.80, 1.0, rn), 1.6)) : crest * exp(-(rn - 1.) * 4.5) + 380. * (1. - exp(-(rn - 1.) * 4.5));
  // delta fan
  vec2 v = p - JA; float dA = length(v) / 13000., ph = atan(v.x * JAX.y - v.y * JAX.x, dot(v, JAX));
  float edge = 1. + (afbm(vec2(ph * 5., 2.), 0.) - 0.5) * 0.35 - 0.3 * (ph / 0.95) * (ph / 0.95);
  float fan = (1. - smoothstep(edge - 0.04, edge, dA)) * (1. - smoothstep(0.8, 1.1, abs(ph)));
  float fingers = (0.5 + 0.5 * sin(ph * 17. + n1 * 14. + n2 * 3.)) * smoothstep(0.2, 0.7, dA);
  h += fan * (95. * (1. - pow(dA, 1.8)) + 18. * fingers);
  // inlet valley, west of the apex
  float vx = p.x - JA.x, vz = JA.y + 1700. * sin(vx / 4200.) + 600. * sin(vx / 1300.);
  h -= (1. - smoothstep(350., 900., abs(p.y - vz))) * smoothstep(400., -2500., vx) * 140.;
  // small craters (two sizes)
  h += craters(p, 2600., .82, fw) + craters(p, 650., .70, fw);
  // colour: plains butterscotch fines, darker crater floor + dark sand, pale layered delta, bright bedrock on the rim
  vec3 fines = vec3(.62, .38, .22), floorC = vec3(.40, .27, .19), sand = vec3(.17, .12, .10), deltaC = vec3(.70, .50, .34), bed = vec3(.68, .52, .40);
  alb = rn < 0.97 ? floorC : fines;
  alb = mix(alb, fines, smoothstep(0.84, 1.0, rn) * 0.7);
  alb = mix(alb, sand, smoothstep(0.58, 0.78, afbm(p / 2300. + 9., fw / 2300.)) * 0.7 * (1. - fan));
  alb = mix(alb, deltaC * (0.85 + 0.3 * fingers), fan * 0.85);
  alb = mix(alb, bed, smoothstep(0.88, 1.0, rn) * (1. - smoothstep(1.0, 1.08, rn)) * 0.55);
  alb *= 0.82 + 0.36 * n2;
  return h;
}`,Bl="varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",rn=e=>`
${Os(e)}
${Fl}
${Ol}
const float RM = 3389500.;
vec3 sunCol(float se){ float am = 1. / (max(se, 0.) + 0.06); return exp(-vec3(0.05, 0.085, 0.15) * am * 1.6) * smoothstep(-0.04, 0.05, se); }
// aerial perspective: dust scale height ~11 km, ~30 km visibility on the floor
vec2 aerial(float h0, float h1, float dist){ float H = 11000., b = 1. / 26000.; float a = exp(-max(h0, 0.) / H), c = exp(-max(h1, 0.) / H);
  float od = abs(h1 - h0) > 1. ? b * H * abs(a - c) * dist / abs(h1 - h0) : b * a * dist; return vec2(exp(-od), od); }
// lit procedural ground at P (colony coords, height 0), fw = its pixel footprint (fwidth, taken by the caller in uniform flow)
vec3 jezLit(vec3 P, float fw, vec3 S, float amb){
  vec3 alb; float e = max(fw * 0.7, 25.);
  vec3 ax; float hx = jezH(P.xz + vec2(e, 0.), fw, ax), hz = jezH(P.xz + vec2(0., e), fw, ax), h0 = jezH(P.xz, fw, alb);
  vec3 n = normalize(vec3(-(hx - h0) / e, 1., -(hz - h0) / e));
  float NL = max(dot(n, S), 0.);
  float self = smoothstep(-0.02, 0.06, dot(n, S) - 0.0);
  return alb * (NL * self * sunCol(S.y) * 2.0 + vec3(.95, .6, .36) * 0.25 * amb * (0.6 + 0.4 * n.y));
}
// one haze for the colony's terrain mesh and the dome's floor beyond it: the scene's linear fog (capped at HCAP) or the aerial haze,
// whichever is more, at the same slant distance, so the haze never thins outward across the mesh edge (that read as a bright seam)
const float HCAP = 0.62;
float jezHaze(float d, float h0, float fn, float ff){ return max(min(clamp((d - fn) / max(ff - fn, 1.), 0., 1.), HCAP), 1. - aerial(h0, 0., d).x); }
vec3 jezHazeCol(vec3 rd, vec3 S, float k){ return marsSky(normalize(vec3(rd.x, 0.02, rd.z)), S, k); }
// aerial haze over a ground colour seen from ro along rd: the haze takes the horizon colour in that direction
vec3 jezAir(vec3 gc, vec3 ro, vec3 rd, float hgt, float dist, vec3 S, float k){
  vec2 ae = aerial(ro.y, hgt, dist);
  return gc * ae.x + marsSky(normalize(vec3(rd.x, 0.02, rd.z)), S, k) * (1. - ae.x);
}`,Vl=e=>`
uniform vec3 uSun, uOrigin; uniform float uK, uNight, uT, uAmb, uFogN, uFogF;
varying vec3 vW;
${rn(e)}
void main(){
  vec3 ro = cameraPosition - uOrigin, rd = normalize(vW - cameraPosition), S = normalize(uSun);
  vec3 sky = marsSky(rd, S, uK);
  // stars: one candidate per cell of a 3D grid on the unit sphere, drawn as a ~1.3 px gaussian (no sub-pixel shimmer)
  float px = max(length(fwidth(rd)), 1e-5);
  float vis = (1. - smoothstep(0.0, 0.25, dot(sky, vec3(.3, .55, .15)) * 40.));
  if (vis > 0.) { vec3 g = rd * 180., gi = floor(g); float hs = ah3(gi);
    if (hs > 0.8) { vec3 sp = (gi + 0.2 + 0.6 * vec3(ah3(gi + 1.7), ah3(gi + 3.1), ah3(gi + 5.3))) / 180.;
      float d = length(normalize(sp) - rd) / (px * 1.3), m = pow((hs - 0.8) / 0.2, 6.);
      sky += vec3(1., 0.95, 0.88) * exp(-d * d) * (0.03 + 2.4 * m) * vis; } }
  sky += vec3(1.0, 0.95, 0.86) * 60. * marsSunDisc(rd, S) * sunCol(S.y) * (1. - uNight * 0.6);
  vec3 col = sky;
  // ground: the planet sphere under the colony (true horizon dip), and the crater rim as a silhouette where it stands above the ray
  vec3 c0 = vec3(0., -RM, 0.), oc = ro - c0; float b = dot(oc, rd), disc = b * b - (dot(oc, oc) - RM * RM);
  float tg = disc > 0. ? -b - sqrt(disc) : -1.;
  vec2 rh = rd.xz / max(length(rd.xz), 1e-4); vec2 qo = ro.xz - JC;
  float bb = dot(qo, rh), cc = dot(qo, qo) - JR * JR, dd = bb * bb - cc;
  float dr = dd > 0. ? -bb + sqrt(dd) : -1.;                       // far crossing of the rim circle (we are inside the crater)
  float hit = 0.; vec3 gc = vec3(0.); float dist = 0., hgt = 0.;
  if (dr > 0.) {
    vec2 pc = ro.xz + rh * dr; float az = atan(pc.y - JC.y, pc.x - JC.x);
    float crest = rimCrest(az) + (afbm(pc / 2500., 0.) - 0.5) * 220. - dr * dr / (2. * RM);
    float tanR = rd.y / max(length(rd.xz), 1e-4), tanC = (crest - ro.y) / dr;
    if (tanR < tanC && (tg < 0. || tg * length(rd.xz) > dr)) {      // the inner wall of the far rim
      hit = 1.; dist = dr / max(length(rd.xz), 1e-4); hgt = ro.y + rd.y * dist;
      vec3 n = normalize(vec3(-(pc.x - JC.x) / JR * 0.8, 1., -(pc.y - JC.y) / JR * 0.8));
      float sh = 0.75 + 0.5 * afbm(vec2(az * 60., hgt / 90.), 0.);
      gc = vec3(.62, .46, .34) * sh * (max(dot(n, S), 0.) * sunCol(S.y) * 2.0 + vec3(.95, .6, .36) * 0.25 * uAmb);
    }
  }
  if (hit < 0.5 && tg > 0.) {
    vec3 P = ro + rd * tg; dist = tg; hgt = 0.;
    float inner = 1. - smoothstep(4150., 4400., max(abs(P.x), abs(P.z)));  // under the colony's own 9 km terrain: never seen, shade it flat
    if (inner > 0.999) { gc = vec3(.5, .32, .2) * (max(S.y, 0.) * sunCol(S.y) * 2.0 + vec3(.95, .6, .36) * 0.25 * uAmb); hit = 1.; }
  }
  if (hit < 0.5 && tg > 0.) {
    vec3 P = ro + rd * tg; dist = tg; hgt = 0.;
    gc = jezLit(P, max(length(fwidth(P.xz)), 1.), S, uAmb);
    hit = 1.;
  }
  if (hit > 0.5) col = hgt > 0. ? jezAir(gc, ro, rd, hgt, dist, S, uK) : mix(gc, jezHazeCol(rd, S, uK), jezHaze(dist, ro.y, uFogN, uFogF)); // floor: the terrain mesh's haze
  gl_FragColor = vec4(col, 1.);
}`,Nl="varying vec2 vS; void main(){ vS = position.xy; gl_Position = vec4(position.xy, 0., 1.); }",Ul=e=>`
uniform float uE, uT, uAsp, uFlow; uniform vec3 uSky, uLit; uniform vec2 uSunS;
varying vec2 vS;
${Os(e)}
float fb(vec2 p){ return afbm(p, 0.); }
void main(){
  float e = uE; vec2 s = vS * vec2(uAsp, 1.); float r = length(s), ang = atan(s.y, s.x), lr = log(max(r, 1e-3));
  // ---- heat: glow builds at the frame edges; the plasma streaks are cut to a trace (they read as a warp jump), the lens pass shimmers
  float heat = smoothstep(0.03, 0.20, e) * (1. - smoothstep(0.31, 0.40, e));
  float edge = smoothstep(0.62, 1.55, r);
  float fl = 0.8 + 0.2 * an(vec2(uT * 9., 3.)) + 0.15 * an(vec2(ang * 3., uT * 4.));
  float str = pow(an(vec2(ang * 46. / 6.2832 * 6.2832, lr * 2.2 - uFlow * 9.)), 5.) + 0.6 * pow(an(vec2(ang * 120. / 6.2832 * 6.2832 + 40., lr * 3. - uFlow * 13.)), 8.);
  vec3 plasma = mix(vec3(1.0, 0.34, 0.12), vec3(1.0, 0.50, 0.38), edge);         // hot orange, pinker where it is thinnest
  float hk = heat * heat;
  vec3 add = plasma * fl * (edge * edge * 0.9 * heat + str * edge * edge * 0.1 * hk);
  add += vec3(1.0, 0.45, 0.2) * hk * 0.06 * (1. - smoothstep(0., 0.9, r));        // faint shock-layer glow ahead
  // ---- haze: dust layers we fall through (infinite zoom, layers flow outward), heaviest at the swap, then they part
  float cover = smoothstep(0.15, 0.27, e) * (1. - smoothstep(0.36, 0.66, e));
  float a = 0.; vec3 hc = vec3(0.);
  if (cover > 0.) {
    for (int i = 0; i < 3; i++) {
      float ph = fract(uFlow * 0.9 + float(i) / 3.), w = sin(3.14159 * ph);
      vec2 u = s / (0.3 + ph * 1.5) + vec2(float(i) * 7.1, float(i) * 3.3);
      float d = fb(u * 2.6) + 0.35 * (fb(u * 9.) - 0.5), thr = mix(0.36, 0.86, smoothstep(0.30, 0.62, e));   // holes open as we drop
      float m = smoothstep(thr - 0.10, thr + 0.12, d) * w;
      float lit = 0.5 + (fb(u * 2.6 + uSunS * 0.05) - fb(u * 2.6 - uSunS * 0.05)) * 9.;  // billows lit from the sun side, shaded away from it
      float dens = smoothstep(thr, thr + 0.35, d);
      hc += mix(uSky * 0.42, uLit, clamp(lit, 0., 1.)) * (1. - 0.35 * dens) * m; a += m;
    }
    hc = mix(uSky * 0.5, hc / max(a, 1e-3), clamp(a * 1.3, 0., 1.)); a = clamp(a * 0.85, 0., 1.);   // gaps between billows: deeper haze
    float full = smoothstep(0.24, 0.27, e) * (1. - smoothstep(0.33, 0.38, e));     // swap window: fully covered
    a = mix(a, 1., full) * cover;
  }
  vec3 col = hc * a + add * (1. - 0.5 * a);
  gl_FragColor = vec4(col, a);
}`;function Bs({THREE:e,origin:t=new e.Vector3(0,-6e3,0),nz:r=null}={}){let s=e.MathUtils.smoothstep,a=D=>Math.min(1,Math.max(0,D)),c={uSun:{value:new e.Vector3(-.9,.33,-.2).normalize()},uOrigin:{value:t.clone()},uK:{value:1},uNight:{value:0},uT:{value:0},uAmb:{value:1},uFogN:{value:500},uFogF:{value:4200}};r&&(c.tNz={value:r});let C=new e.Mesh(new e.SphereGeometry(6e3,64,32),new e.ShaderMaterial({vertexShader:Bl,fragmentShader:Vl(!!r),uniforms:c,side:e.BackSide,depthWrite:!1,depthTest:!1,fog:!1}));C.frustumCulled=!1,C.renderOrder=-20,C.visible=!1,C.name="mars-air-dome";let x={uE:{value:0},uT:{value:0},uAsp:{value:1},uFlow:{value:0},uSky:{value:new e.Color(.9,.6,.38)},uLit:{value:new e.Color(1.2,.8,.5)},uSunS:{value:new e.Vector2(-1,.4)}};r&&(x.tNz={value:r});let L=new e.BufferGeometry;L.setAttribute("position",new e.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let v=new e.Mesh(L,new e.ShaderMaterial({vertexShader:Nl,fragmentShader:Ul(!!r),uniforms:x,transparent:!0,depthWrite:!1,depthTest:!1,fog:!1,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor}));v.frustumCulled=!1,v.renderOrder=999,v.visible=!1,v.name="mars-air-veil";let N=new e.Color,O=(D,ne,te,Q)=>{let Ae=te.y,Ce=ne.x*te.x+ne.y*te.y+ne.z*te.z,Ve=Math.max(ne.y,0),E=Math.max(Ce,0),be=s(Ae,-.1,.12),T=s(Ae,-.32,0),Me=s(Math.pow(Ve,.42),0,1);D.setRGB(.9+(.34-.9)*Me,.62+(.205-.62)*Me,.4+(.13-.4)*Me);let R=.68+.55*E**4+.4*E**30;R*=.38+.62*s(Ce,-.7,.7)+(1-(.38+.62*s(Ce,-.7,.7)))*s(Ae,.08,.45),R*=.11*T+(1-.11*T)*be,R*=.75+.25*s(Ae,-.3,.6),D.multiplyScalar(R);let le=(E**90*2.2+E**16*.45+E**5*.08)*T*(.95+(.3-.95)*be);D.r+=.3*le+.0022,D.g+=.5*le+.0028,D.b+=.98*le+.0055;let ke=Math.pow(Q,2.6)+(Math.pow(Q,.6)-Math.pow(Q,2.6))*Math.exp(-Ve*7);return D.multiplyScalar(ke),D},p=new e.Vector3,h=new e.Vector3,f=new e.Vector3,U=(D,ne=c.uSun.value,te=c.uK.value,Q=null)=>{D.setRGB(0,0,0);let Ae=0;for(let Ce=0;Ce<8;Ce++){let Ve=Ce/8*Math.PI*2;p.set(Math.cos(Ve),.03,Math.sin(Ve)).normalize();let E=Q?1+Math.max(0,p.x*Q.x+p.z*Q.z)*2:1;O(N,p,ne,te),D.r+=N.r*E,D.g+=N.g*E,D.b+=N.b*E,Ae+=E}return D.multiplyScalar(1/Ae)},j=D=>(p.set(0,1,0),O(D,p,c.uSun.value,1),U(N),D.lerp(N,.5)),ve={e:0,flow:0,prevE:0};function he(D,ne={}){D=a(D);let{inCol:te=!1,cam:Q=null,t:Ae=0,dt:Ce=0,alt:Ve=0,fog:E=null,sunDir:be=null,night:T=0}=ne;if(ve.flow+=(Ce||0)*.12+Math.abs(D-ve.prevE)*4,ve.prevE=D,ve.e=D,x.uE.value=D,x.uT.value=Ae,x.uFlow.value=ve.flow,Q&&(x.uAsp.value=Q.aspect||1),v.visible=D>.005&&D<.7,be&&c.uSun.value.copy(be).normalize(),c.uNight.value=T,c.uT.value=Ae,c.uK.value=te?.35+.65*s(D,.3,.52):0,c.uAmb.value=1-.85*T,C.visible=!!te,Q&&te&&(C.position.copy(Q.position),C.updateMatrixWorld()),U(x.uSky.value,c.uSun.value,1),x.uSky.value.lerp(N.setRGB(.55,.22,.12),1-s(D,.22,.4)),x.uLit.value.copy(x.uSky.value).multiplyScalar(1.9),Q&&(h.copy(c.uSun.value).transformDirection(Q.matrixWorldInverse),x.uSunS.value.set(h.x,h.y).normalize()),E&&te){Q&&Q.getWorldDirection(f),U(E.color,c.uSun.value,c.uK.value,Q?f:null);let Me=Math.max(0,Ve),R=s(D,.45,1);E.near=500+Me*1.5*(1-R*.5),E.far=Math.max(4200,(4200+Me*6)*(.55+.45*R)),c.uFogN.value=E.near,c.uFogF.value=E.far}}return{dome:C,veil:v,entry:he,roots:()=>[v,C],hemi:j,horizon:U,skyAt:O,state:ve,uniforms:{dome:c,veil:x}}}var Da=`
const float PI = 3.14159265;
float hash12(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
float hash13(vec3 p){ p = fract(p * 0.3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash13(i), hash13(i + vec3(1,0,0)), f.x), mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x), mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm3(vec3 p){ float v = 0., a = .5; for(int i = 0; i < 3; i++){ v += a * vnoise(p); p *= 2.07; a *= .5; } return v; }
vec4 cubicW(float v){ float v2=v*v, v3=v2*v; return vec4(1.-3.*v+3.*v2-v3, 4.-6.*v2+3.*v3, 1.+3.*v+3.*v2-3.*v3, v3)/6.; }
float bicubicR(sampler2D t, vec2 uv, vec2 res){   // B-spline from 4 bilinear taps: low-res maps stay round up close
  uv=uv*res-.5; vec2 f=fract(uv); uv-=f; vec4 xc=cubicW(f.x), yc=cubicW(f.y);
  vec4 c=uv.xxyy+vec2(-.5,1.5).xyxy, sw=vec4(xc.xz+xc.yw, yc.xz+yc.yw), o=(c+vec4(xc.yw,yc.yw)/sw)/res.xxyy;
  float a=texture2D(t,o.xz).r, b=texture2D(t,o.yz).r, d=texture2D(t,o.xw).r, e=texture2D(t,o.yw).r;
  return mix(mix(e,d,sw.x/(sw.x+sw.y)), mix(b,a,sw.x/(sw.x+sw.y)), sw.z/(sw.z+sw.w)); }
// direction on the unit sphere -> three.js SphereGeometry uv
vec2 dirToUv(vec3 p){ return vec2(fract(atan(p.z, -p.x) / (2. * PI)), 0.5 + asin(clamp(p.y, -1., 1.)) / PI); }
// tangent frame on the sphere in object space (east = +u, north = +v)
void sphFrame(vec3 p, out vec3 e, out vec3 n){ vec3 c = cross(vec3(0,1,0), p); e = length(c) < 1e-4 ? vec3(0,0,1) : normalize(c); n = cross(p, e); }
// apply a tangent-space (OpenGL style) normal sample to the sphere normal p
vec3 perturb(vec3 p, vec3 nt, float k){ vec3 e, n; sphFrame(p, e, n); nt.xy *= k; return normalize(e * nt.x + n * nt.y + p * max(nt.z, 0.05)); }
// sunlight colour after the air column at sun cosine mu (Kasten-Young airmass), tau = zenith optical depth per channel
vec3 sunTrans(float mu, vec3 tau){ float el = degrees(asin(clamp(mu, -1., 1.))); el = max(el, 0.3);
  float am = 1. / (sin(radians(el)) + 0.50572 * pow(el + 6.07995, -1.6364)); return exp(-tau * am); }
`,nr=`
varying vec3 vP; varying vec2 vUv; varying vec3 vV;
void main(){
  vP = position; vUv = uv;
  mat3 M = mat3(modelMatrix); vec4 w = modelMatrix * vec4(position, 1.);
  vV = transpose(M) * (cameraPosition - w.xyz);           // view vector in object space (meshes only rotate)
  gl_Position = projectionMatrix * viewMatrix * w;
}`,Il=`
uniform sampler2D tMap, tSpec, tNorm, tLights, tClouds;
uniform vec3 uSun; uniform float uGrow, uCloudOff, uCloudH, uSunI;
varying vec3 vP; varying vec2 vUv; varying vec3 vV;
${Da}
void main(){
  vec3 p = normalize(vP), V = normalize(vV), L = normalize(uSun);
  float mu = dot(p, L);
  vec3 alb = texture2D(tMap, vUv).rgb;
  float ocean = smoothstep(0.35, 0.7, texture2D(tSpec, vUv).r);
  // the source map paints the sea near-black; lift it to a physical deep blue, keep shallows/ice from the map
  vec3 seaAlb = max(alb, vec3(0.010, 0.036, 0.100)) + vec3(0.0, 0.01, 0.03) * smoothstep(0.0, 0.2, alb.b);
  vec3 base = mix(alb, seaAlb, ocean);

  // relief: normal map on land only, fades toward the poles' texture pinch
  vec3 nt = texture2D(tNorm, vUv).rgb * 2. - 1.;
  vec3 N = perturb(p, nt, 0.8 * (1. - ocean));

  // cloud cover straight above (dims night lights) and cloud shadow: sample the cloud map where the sun ray crosses the cloud deck
  float cover = texture2D(tClouds, vec2(fract(vUv.x + uCloudOff), vUv.y)).r;
  float mus = max(mu, 0.12);
  vec3 q = normalize(p + L * (uCloudH / mus));              // cloud deck point on the way to the sun (radii units)
  vec2 uq = dirToUv(q); uq.x = fract(uq.x + uCloudOff);
  float sh = textureLod(tClouds, uq, 2.2).r;                // lod keeps it soft and avoids the atan seam
  float shadow = 1. - 0.62 * smoothstep(0.15, 0.85, sh) * smoothstep(0.0, 0.25, mu + 0.05);

  // sunlight through the atmosphere: orange/red toward the terminator
  vec3 sunCol = sunTrans(mu, vec3(0.034, 0.075, 0.175));
  float NL = max(dot(N, L), 0.);
  NL *= smoothstep(-0.02, 0.07, mu);                       // geometric terminator so relief cannot leak light onto the night side
  vec3 col = base * sunCol * NL * uSunI * shadow;
  // blue Rayleigh sky fill on the day side, and the pink/orange twilight band at the terminator
  col += base * vec3(0.10, 0.17, 0.34) * 0.55 * smoothstep(-0.12, 0.6, mu);
  col += vec3(0.95, 0.42, 0.22) * 0.050 * exp(-pow((mu + 0.015) / 0.075, 2.)) * (0.35 + 0.65 * (1. - ocean * 0.5));

  // ocean: tight sun glint + broad sheen, plus Fresnel sky reflection toward the limb
  vec3 H = normalize(L + V); float nh = max(dot(normalize(p), H), 0.), vh = max(dot(V, H), 0.);
  float F = 0.02 + 0.98 * pow(1. - max(dot(p, V), 0.), 5.);
  float glint = pow(nh, 2400.) * 70. + pow(nh, 420.) * 6. + pow(nh, 90.) * 0.12;
  float lit = smoothstep(0.0, 0.12, mu);
  float gl = glint * (0.35 + 1.6 * F); gl /= 1. + gl / 8.;   // soft cap: at grazing the Fresnel boost made the glint a white sun disc on the skim
  col += ocean * lit * (1. - smoothstep(0.1, 0.8, cover)) * vec3(1.0, 0.93, 0.82) * sunCol * gl;
  col += ocean * vec3(0.10, 0.20, 0.42) * F * 1.4 * smoothstep(-0.2, 0.5, mu);

  // night lights: real NASA map, warm sodium, switched on region by region as 'uGrow' rises
  float night = 1. - smoothstep(-0.14, 0.06, mu);
  float li = clamp((bicubicR(tLights, vUv, vec2(2048., 1024.)) - 0.10) / 0.8, 0., 1.);   // bicubic: the 2k map stays round on the close pull out   // the source map has a dim continental haze; keep only lamps
  float lg = max(textureLod(tLights, vUv, 3.0).r - 0.07, 0.);               // bleed for the glow around cities
  float dCell = hash12(floor(vUv * vec2(72., 36.)) + 3.1);  // ~5 degree regions pop on in random order
  float dTex = hash12(floor(vUv * vec2(2048., 1024.)));     // individual lamps trail behind their region
  float onAt = dCell * 0.72 + dTex * 0.28;
  float on = smoothstep(onAt, onAt + 0.06, uGrow * 1.08);
  vec3 sodium = vec3(1.0, 0.58, 0.24);
  vec3 lights = sodium * (pow(li, 1.35) * 2.6 + lg * lg * 0.9) * on;
  col += lights * night * (1. - 0.82 * smoothstep(0.1, 0.8, cover));

  gl_FragColor = vec4(col, 1.);
}`,Gl=`
uniform sampler2D tClouds; uniform vec3 uSun; uniform float uSunI; uniform sampler2D tLights; uniform vec4 uHole;
varying vec3 vP; varying vec2 vUv; varying vec3 vV;
${Da}
void main(){
  vec3 p = normalize(vP), V = normalize(vV), L = normalize(uSun);
  float mu = dot(p, L);
  // B-spline taps (density and its slope): bilinear texels read as hard squares once the camera skims the deck
  vec2 res = vec2(textureSize(tClouds, 0)), px = 1. / res;
  float d0 = bicubicR(tClouds, vUv, res);
  float dx = bicubicR(tClouds, vUv + vec2(px.x, 0.), res), dy = bicubicR(tClouds, vUv + vec2(0., px.y), res);
  // fine detail so the 2k map holds up in close shots; only inside existing cloud
  float nz = fbm3(p * 26.) - 0.5;
  float dens = clamp(d0 + nz * 0.55 * smoothstep(0.03, 0.4, d0) * (1.1 - d0), 0., 1.);
  dens = smoothstep(0.06, 0.78, dens);
  dens *= 1. - uHole.w * (1. - smoothstep(0.07, 0.16, length(p - uHole.xyz)));   // clear night over the opening site
  // puffiness: treat density as height, light the bumps
  vec3 e, n; sphFrame(p, e, n);
  vec3 N = normalize(p - (e * (dx - d0) + n * (dy - d0)) * 14.);
  float NL = max(dot(N, L), 0.) * smoothstep(-0.03, 0.1, mu);
  vec3 sunCol = sunTrans(mu, vec3(0.034, 0.075, 0.175));
  float NV = max(dot(p, V), 0.);
  // thick cloud: lit tops, shaded cores; thin cloud forward-scatters a little light past the terminator
  vec3 col = vec3(0.93, 0.95, 0.98) * sunCol * NL * uSunI * mix(1., 0.78, dens);
  col += vec3(0.10, 0.17, 0.34) * 0.55 * smoothstep(-0.12, 0.6, mu) * 0.9;
  col += vec3(0.95, 0.5, 0.3) * 0.05 * exp(-pow((mu + 0.01) / 0.08, 2.)) * dens;
  // faint city glow under the deck on the night side
  float night = 1. - smoothstep(-0.14, 0.06, mu);
  col += vec3(1.0, 0.58, 0.24) * max(textureLod(tLights, vUv, 3.0).r - 0.07, 0.) * 0.9 * night * dens;
  float a = dens * (1. + 0.5 * (1. - NV));
  gl_FragColor = vec4(col, clamp(a, 0., 1.) * 0.97);
}`,Tl=`
uniform sampler2D tMap, tNorm; uniform vec3 uSun; uniform float uSunI, uAlbedo, uRelief;
varying vec3 vP; varying vec2 vUv; varying vec3 vV;
${Da}
void main(){
  vec3 p = normalize(vP), V = normalize(vV), L = normalize(uSun);
  float mu = dot(p, L);
  vec3 alb = texture2D(tMap, vUv).rgb;
  alb = pow(alb, vec3(1.25)) * uAlbedo;                      // the map is contrast-stretched; pull toward real lunar albedo
  vec3 N = perturb(p, texture2D(tNorm, vUv).rgb * 2. - 1., uRelief);
  float m0 = max(dot(N, L), 0.) * smoothstep(-0.04, 0.05, mu), m1 = max(dot(N, V), 0.04);
  float ls = 2. * m0 / (m0 + m1);                            // regolith is nearly flat-lit to the limb until the sun gets low
  float val = mix(m0, ls, 0.55);
  vec3 col = alb * val * uSunI;
  col += alb * vec3(0.35, 0.45, 0.7) * 0.004;               // earthshine
  gl_FragColor = vec4(col, 1.);
}`,Wl=`
uniform sampler2D tMap, tNorm; uniform vec3 uSun; uniform float uSunI, uRelief, uDomes, uBump, uR;
varying vec3 vP; varying vec2 vUv; varying vec3 vV;
${Da}
float lumA(vec2 uv){ return dot(texture2D(tMap, uv).rgb, vec3(.35, .5, .15)); }
void main(){
  vec3 c = vP + vV, rd = normalize(-vV);                      // object-space camera and view ray
  float b = dot(c, rd), q = sqrt(max(dot(c, c) - b * b, 0.)); // closest approach of the ray to the centre
  float fw = max(fwidth(q), 1e-5), cov = clamp(0.5 - (q - uR) / fw, 0., 1.);
  if (cov <= 0.) discard;
  float th = -b - sqrt(max(uR * uR - q * q, 0.));
  vec3 p = normalize(c + rd * th);                           // hit point (or the tangent point on the limb pixel)
  vec3 V = -rd, L = normalize(uSun);
  float mu = dot(p, L);
  vec2 uv = dirToUv(p);
  // derivatives from the smooth uv of the mesh (the atan seam would blow up dFdx of uv)
  vec2 gx = dFdx(vUv), gy = dFdy(vUv); gx.x = clamp(gx.x, -.004, .004); gy.x = clamp(gy.x, -.004, .004);
  // the mesh's uv derivatives miss the foreshortening of the true sphere: toward the limb a pixel spans far more map, so widen
  // the footprint by 1/cos (a mip bias at grazing angles). Without it the albedo and bump alias into sparkle on the edge.
  float slant = 1. - max(dot(p, -rd), 0.), fsh = mix(1., 1. / max(1. - slant, 0.06), 0.85);
  gx *= fsh; gy *= fsh;
  vec3 alb = textureGrad(tMap, uv, gx, gy).rgb;
  vec3 blur = textureGrad(tMap, uv, gx * 6., gy * 6.).rgb;
  alb = max(alb + (alb - blur) * 0.55 * (1. - smoothstep(0.5, 0.85, slant)), 0.); // local contrast: crater rims, chasma walls, dune fields (eased off toward the foreshortened limb)
  vec2 fwu = max(abs(gx), abs(gy));
  vec2 st = clamp(fwu * 1.2, vec2(1. / 4096., 1. / 2048.), vec2(0.004));
  float hx = lumA(uv + vec2(st.x, 0.)) - lumA(uv - vec2(st.x, 0.)), hy = lumA(uv + vec2(0., st.y)) - lumA(uv - vec2(0., st.y));
  vec3 nt = textureGrad(tNorm, uv, gx, gy).rgb * 2. - 1.; nt.xy *= uRelief;
  nt.xy -= vec2(hx, hy) * uBump * (1.5 / 4096.) / st.x;
  // sub-texel regolith: only where a map texel covers several pixels; fades out before it can alias
  float tex = 4096. * max(fwu.x, fwu.y * 2.), dk = 1. - smoothstep(0.35, 0.9, tex);
  if (dk > 0.) { float n = fbm3(p * 900.) - 0.5; alb *= 1. + n * 0.22 * dk; nt.xy += vec2(fbm3(p * 700. + 3.) - .5, fbm3(p * 700. + 9.) - .5) * 0.5 * dk; }
  vec3 N = perturb(p, normalize(nt), 1.);
  // ice: the map's own caps (bright, unsaturated), edge broken up so it is not a smooth band
  float lat = asin(clamp(p.y, -1., 1.)), mx = max(alb.r, max(alb.g, alb.b)), sat = (mx - min(alb.b, min(alb.r, alb.g))) / max(mx, 1e-3);
  float ice = smoothstep(0.62, 0.85, mx) * (1. - smoothstep(0.18, 0.42, sat));
  ice = max(ice, smoothstep(1.39, 1.45, abs(lat) + (fbm3(p * 22.) - 0.5) * 0.07));
  ice *= smoothstep(1.05, 1.25, abs(lat));
  vec3 rust = pow(alb, vec3(1.22)) * 1.32; float l = dot(rust, vec3(.3, .55, .15));
  rust = max(mix(vec3(l), rust, 1.18), 0.) * vec3(1.0, 0.92, 0.70);   // rich butterscotch rust, a touch more saturated than lit
  vec3 frost = vec3(0.80, 0.78, 0.76) * (0.7 + 0.2 * l);
  vec3 A = mix(rust, frost, ice * 0.85);                     // subtle: a pale cap, not a white sticker
  vec3 sunCol = sunTrans(mu, vec3(0.05, 0.085, 0.15));
  // terminator: Lambert with a few degrees of penumbra (the sun's disc + a little dust forward-scatter), then near black
  float gate = smoothstep(-0.035, 0.09, mu);
  float m0 = max(dot(N, L) + 0.04, 0.) / 1.04 * gate, m1 = max(dot(p, V), 0.05);
  float val = mix(m0, 2. * m0 / (m0 + m1), 0.12);
  vec3 col = A * sunCol * val * uSunI;
  col += A * vec3(0.95, 0.60, 0.36) * 0.03 * smoothstep(-0.05, 0.6, mu);           // dust fill, day side only
  col += vec3(0.95, 0.45, 0.22) * 0.016 * exp(-((mu - 0.01) / 0.07) * ((mu - 0.01) / 0.07));         // thin warm twilight band on the terminator
  col += A * vec3(0.5, 0.3, 0.25) * 0.004 * (1. - smoothstep(-0.2, 0.05, mu));       // whisper of night so the dark side still has shape
  // limb haze: optical depth of a thin dust layer grows as 1/cos toward the edge; brighter on the lit side, a faint blue forward lobe
  float hz = clamp(pow(slant, 6.) * 0.3 + pow(slant, 18.) * 0.35, 0., 0.5);
  float lit = smoothstep(-0.06, 0.45, mu);
  vec3 haze = vec3(1.0, 0.62, 0.38) * 0.5 * uSunI * sunCol * lit;   // butterscotch dust, lit by the same sun (warm, not cream)
  col = mix(col, haze, hz * smoothstep(-0.1, 0.2, mu));
  col += vec3(1.0, 0.66, 0.4) * pow(slant, 14.) * smoothstep(0.1, 0.7, mu) * 0.32 * uSunI;   // lit limb: a thin warm line that the halo rim continues
  float dome = smoothstep(0.9, 0.97, vnoise(p * 380.)) * smoothstep(0.62, 0.72, fbm3(p * 4.) * 1.35);
  col += vec3(1., 0.68, 0.3) * dome * (1. - smoothstep(-0.12, 0.05, mu)) * 2.4 * uDomes;
  gl_FragColor = vec4(col * cov, cov);                       // premultiplied: the AA'd limb blends over the stars
}`,jl=`
varying vec3 vN; varying vec3 vO;
void main(){ vN = normal; vO = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,ql=`
uniform vec3 uSun; uniform float uSunI, uA;
varying vec3 vN; varying vec3 vO;
${Da}
void main(){
  vec3 N = normalize(vN), L = normalize(uSun);
  float n = fbm3(vO * 9.);
  vec3 alb = vec3(0.075, 0.064, 0.056) * (0.8 + 0.4 * n);
  float m0 = max(dot(N, L), 0.);
  vec3 col = alb * m0 * uSunI * 2.2 + alb * 0.02;
  gl_FragColor = vec4(col * uA, uA);
}`,Xl=`
varying vec3 vW;
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,Vs=`
uniform vec3 uCenter, uSun, uBetaR, uBetaM, uBetaMe, uG, uSunCol;
uniform float uRp, uRa, uHr, uHm, uK;
varying vec3 vW;
const float PI = 3.14159265;
float dens(float h, float H){ return exp(-max(h, 0.) / H); }
void main(){
  vec3 ro = cameraPosition - uCenter, rd = normalize(vW - cameraPosition);
  float b = dot(ro, rd), cA = dot(ro, ro) - uRa * uRa, dA = b * b - cA;
  if (dA <= 0.) discard;
  float sA = sqrt(dA), t0 = max(-b - sA, 0.), t1 = -b + sA;
  float cP = dot(ro, ro) - uRp * uRp, dP = b * b - cP;
  if (dP > 0.) { float th = -b - sqrt(dP); if (th > 0.) t1 = min(t1, th); }   // stop at the ground
  if (t1 <= t0) discard;
  float tmin = clamp(-b, t0, t1), LA = tmin - t0, LB = t1 - tmin;
  float mu = dot(rd, uSun);
  vec3 phR = vec3(3. / (16. * PI) * (1. + mu * mu));
  vec3 g = uG; vec3 phM = (1. - g * g) / (4. * PI * pow(1. + g * g - 2. * g * mu, vec3(1.5)));
  float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec3 odV = vec3(0.), sR = vec3(0.), sM = vec3(0.);
  float dsh = 0.3 * uHr;
  for (int k = 0; k < 16; k++) {
    float ta, tb;
    if (k < 8) { int i = 7 - k; float s0 = float(i) / 8., s1 = float(i + 1) / 8.; ta = tmin - LA * s1 * s1 * s1; tb = tmin - LA * s0 * s0 * s0; }
    else       { int i = k - 8; float s0 = float(i) / 8., s1 = float(i + 1) / 8.; ta = tmin + LB * s0 * s0 * s0; tb = tmin + LB * s1 * s1 * s1; }
    float dt = tb - ta; if (dt <= 0.) continue;
    vec3 pos = ro + rd * (0.5 * (ta + tb) + (jit - 0.5) * 0.7 * dt);   // dither the sample inside its slot to hide banding
    float h = length(pos) - uRp;
    float dR = dens(h, uHr) * dt, dM = dens(h, uHm) * dt;
    odV += uBetaR * dR + uBetaMe * dM;
    // sunlight reaching this sample: shadow of the planet, then optical depth up to the top of the atmosphere
    float pl = dot(pos, uSun);
    float perp = length(pos - uSun * pl);
    float lit = pl > 0. ? 1. : smoothstep(uRp - dsh, uRp + dsh, perp);
    if (lit <= 0.) continue;
    float cL = dot(pos, pos) - uRa * uRa, tl = -pl + sqrt(max(pl * pl - cL, 0.));
    float stp = tl / 3.; vec3 odL = vec3(0.);
    for (int j = 0; j < 3; j++) { vec3 q = pos + uSun * (stp * (float(j) + .5)); float hq = length(q) - uRp;
      odL += uBetaR * dens(hq, uHr) * stp + uBetaMe * dens(hq, uHm) * stp; }
    vec3 att = exp(-(odV + odL)) * lit;
    sR += dR * att; sM += dM * att;
  }
  vec3 col = uSunCol * (sR * uBetaR * phR + sM * uBetaM * phM) * uK;
  float tr = dot(exp(-odV), vec3(0.3333));
  gl_FragColor = vec4(col, clamp(1. - tr, 0., 1.) * 0.85);   // premultiplied: also dims the ground seen through a long slant path
}`;function Ns({THREE:e,scene:t,renderer:r,toSun:s,EARTH:a,MOON:c,MARS:C,files:x,nz:L=null}){let p=Math.min(8,r.capabilities.getMaxAnisotropy()),h=[],f={moon:[],mars:[]},U={},j=(J,W,I,G)=>{let w=new e.DataTexture(new Uint8Array([J,W,I,255]),1,1);return w.colorSpace=G?e.SRGBColorSpace:e.NoColorSpace,w.needsUpdate=!0,w},ve=(J,W)=>Do(e,J,{flipY:!0,colorSpace:W?e.SRGBColorSpace:e.NoColorSpace}).then(I=>(I.anisotropy=p,I.wrapS=e.RepeatWrapping,I.needsUpdate=!0,I),()=>null),he=J=>{if(J&&r&&r.initTexture)try{r.initTexture(J)}catch{}},Y=(J,W,I,G)=>{let w={value:I},g=x[J];if(!g)return w;let _=V=>{V&&(he(V),w.value=V)};return G?f[G].push(()=>ve(g,W).then(V=>({t:V,swap:_}))):h.push(ve(g,W).then(_)),w},D=()=>new Promise(J=>typeof requestAnimationFrame=="function"?requestAnimationFrame(()=>J()):setTimeout(J,0));function ne(J){return U[J]?U[J]:U[J]=Promise.all(f[J].map(W=>W())).then(async W=>{for(let{t:I,swap:G}of W)I&&(G(I),await D())})}let te=()=>({value:new e.Vector3().copy(s)}),Q={tMap:Y("earth",!0,j(10,30,70,!0)),tSpec:Y("earthSpec",!1,j(255,255,255)),tNorm:Y("earthNorm",!1,j(128,128,255)),tLights:Y("earthLights",!1,j(0,0,0)),tClouds:Y("clouds",!1,j(0,0,0)),uSun:te(),uGrow:{value:.03},uCloudOff:{value:0},uCloudH:{value:.0085},uSunI:{value:3.3}},Ae=new e.Mesh(new e.SphereGeometry(10,192,96),new e.ShaderMaterial({vertexShader:nr,fragmentShader:Il,uniforms:Q}));Ae.position.copy(a),t.add(Ae);let Ce={tClouds:Q.tClouds,tLights:Q.tLights,uSun:te(),uSunI:Q.uSunI,uHole:{value:new e.Vector4(0,1,0,0)}},Ve=new e.Mesh(new e.SphereGeometry(10*1.0085,160,80),new e.ShaderMaterial({vertexShader:nr,fragmentShader:Gl,uniforms:Ce,transparent:!0,depthWrite:!1}));Ve.position.copy(a),Ve.renderOrder=1,t.add(Ve);let E={tMap:Y("moon",!0,j(150,150,150,!0),"moon"),tNorm:Y("moonNorm",!1,j(128,128,255),"moon"),uSun:te(),uSunI:{value:3.3},uAlbedo:{value:.3},uRelief:{value:1.35}},be=new e.Mesh(new e.SphereGeometry(2.7,128,64),new e.ShaderMaterial({vertexShader:nr,fragmentShader:Tl,uniforms:E}));be.position.copy(c),t.add(be);let T={tMap:Y("mars",!0,j(150,70,40,!0),"mars"),tNorm:Y("marsNorm",!1,j(128,128,255),"mars"),uSun:te(),uSunI:{value:2.2},uRelief:{value:1.25},uDomes:{value:1}};T.uBump={value:11},T.uR={value:6};let Me=new e.Mesh(new e.SphereGeometry(6*1.015,192,96),new e.ShaderMaterial({vertexShader:nr,fragmentShader:Wl,uniforms:T,transparent:!0,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor}));Me.position.copy(C),t.add(Me),Me.renderOrder=1;let R=null;{let J=new e.IcosahedronGeometry(1,4),W=J.attributes.position,I=new e.Vector3,G=(me,tt,ut)=>{let ot=Math.sin(me*12.9898+tt*78.233+ut*37.719)*43758.5453;return ot-Math.floor(ot)};for(let me=0;me<W.count;me++){I.fromBufferAttribute(W,me);let tt=1+.1*Math.sin(I.x*3.1+1)*Math.cos(I.y*2.3)+.06*Math.sin(I.z*5.3+I.x*2);tt-=.22*Math.exp(-I.distanceToSquared({x:.85,y:.25,z:.46})/.09),tt-=.05*G(Math.round(I.x*6),Math.round(I.y*6),Math.round(I.z*6)),I.multiplyScalar(tt),I.x*=1.25,I.z*=.88,W.setXYZ(me,I.x,I.y,I.z)}J.computeVertexNormals();let w={uSun:{value:new e.Vector3(1,0,0)},uSunI:T.uSunI,uA:{value:1}};R=new e.Mesh(J,new e.ShaderMaterial({vertexShader:jl,fragmentShader:ql,uniforms:w,transparent:!0,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor})),R.frustumCulled=!1,R.renderOrder=1,R.matrixAutoUpdate=!1,Me.add(R);let g=new e.Vector3(30,10,38).normalize(),_=new e.Vector3(0,1,0).addScaledVector(g,-g.y).normalize(),V=new e.Vector3().crossVectors(_,g),$=_.clone().multiplyScalar(.85).addScaledVector(V,.55).normalize(),ee=new e.Quaternion,ge=new e.Vector3,Se=new e.Vector3,xe=new e.Euler,ze=new e.Quaternion;R.alpha=1,R.size=.12,R.orbit=1.75*6,R.phase=null,R.onBeforeRender=(me,tt,ut)=>{let ot=R.phase??.3+.18*Math.sin(le*.011);Se.copy($).multiplyScalar(Math.cos(ot)).addScaledVector(g,Math.sin(ot)).multiplyScalar(R.orbit).add(Me.position),xe.set(.3,le*.05,.2),ee.setFromEuler(xe),R.matrixWorld.compose(Se,ee,ge.setScalar(R.size)),ze.copy(ee).invert(),w.uSun.value.copy(T.uSun.value).applyQuaternion(Me.quaternion).applyQuaternion(ze);let bt=ut.position.distanceTo(Me.position);w.uA.value=R.alpha*e.MathUtils.smoothstep(bt,13,20)}}let le=0,ke=(J,W,I)=>{let G={uCenter:{value:J.clone()},uSun:{value:new e.Vector3().copy(s)},uRp:{value:W},uRa:{value:W*I.top},uBetaR:{value:new e.Vector3(...I.bR).divideScalar(W)},uBetaM:{value:new e.Vector3(...I.bM).divideScalar(W)},uBetaMe:{value:new e.Vector3(...I.bMe).divideScalar(W)},uG:{value:new e.Vector3(...I.g)},uSunCol:{value:new e.Vector3(...I.sun)},uHr:{value:I.Hr*W},uHm:{value:I.Hm*W},uK:{value:I.k}},w=new e.Mesh(new e.SphereGeometry(W*I.top,128,64),new e.ShaderMaterial({vertexShader:Xl,fragmentShader:I.frag||Vs,uniforms:G,transparent:!0,depthWrite:!1,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor}));return w.position.copy(J),w.renderOrder=2,t.add(w),w},Qe=ke(a,10,{top:1.1,Hr:.0085,Hm:.0034,bR:[8,19,48],bM:[24,24,24],bMe:[27,27,27],g:[.8,.8,.8],sun:[1,.97,.92],k:15}),pe=ke(C,6,{top:1.07,Hr:.0075,Hm:.012,bR:[3,7,18],bM:[5,3.4,1.8],bMe:[6,5,4.4],g:[.55,.72,.9],sun:[1,.95,.88],k:12,frag:Vs.replace("clamp(1. - tr, 0., 1.) * 0.85","clamp(1. - tr, 0., 1.) * 0.25")}),Ue=[Qe,pe],De=new e.Quaternion,Oe=new e.Vector3,_e=(J,W)=>{De.copy(J.quaternion).invert(),W.value.copy(s).applyQuaternion(De)},Ke=.012,de=.0158,q=new e.Quaternion,S=new e.Vector3;function k({t:J=0,intro:W=1,camPos:I,spin:G=0,hole:w}={}){if(Ae.rotation.y=G+J*Ke,Ve.rotation.y=G+J*de,w&&(Ve.updateMatrixWorld(),q.copy(Ve.quaternion).invert(),S.copy(w).applyQuaternion(q),Ce.uHole.value.set(S.x,S.y,S.z,1)),be.rotation.y=J*.01,Me.rotation.y=J*.02,le=J,_e(Ae,Q.uSun),_e(Ve,Ce.uSun),_e(be,E.uSun),_e(Me,T.uSun),Q.uCloudOff.value=(Ae.rotation.y-Ve.rotation.y)/(2*Math.PI),Q.uGrow.value=.03+.97*W,I)for(let g of Ue){let V=Oe.copy(I).sub(g.position).length()<g.material.uniforms.uRa.value*1.002?e.BackSide:e.FrontSide;g.material.side!==V&&(g.material.side=V,g.material.needsUpdate=!0)}}let P=null;return P=Bs({THREE:e,nz:L}),t.add(P.dome,P.veil),{earth:Ae,moon:be,mars:Me,clouds:Ve,earthAtmo:Qe,marsAtmo:pe,phobos:R,air:P,entry:P?(J,W)=>P.entry(J,W):void 0,entryRoots:P?P.roots:void 0,ready:Promise.all(h),loadDeferred:ne,update:k}}var Ft=e=>Math.min(1,Math.max(0,e)),pt=(e,t,r)=>e<=t?0:e>=r?1:(e=(e-t)/(r-t),e*e*(3-2*e)),lo=e=>1-Math.pow(1-Ft(e),3),Jt=e=>e*e*e*(e*(e*6-15)+10),xt=(e,t,r)=>e+(t-e)*r;function yo(e,t,r,s){let a=e.length,c=[],C=[],x=new Array(a);if(a===2){let v=(t[1]-t[0])/(e[1]-e[0]||1);return N=>N>=e[1]?t[1]:t[0]+v*(N-e[0])}for(let v=0;v<a-1;v++)c[v]=e[v+1]-e[v],C[v]=(t[v+1]-t[v])/c[v];for(let v=1;v<a-1;v++)if(C[v-1]*C[v]<=0)x[v]=0;else{let N=2*c[v]+c[v-1],O=c[v]+2*c[v-1];x[v]=(N+O)/(N/C[v-1]+O/C[v])}let L=(v,N,O,p)=>{let h=((2*v+N)*O-v*p)/(v+N);return Math.sign(h)!==Math.sign(O)?h=0:Math.sign(O)!==Math.sign(p)&&Math.abs(h)>3*Math.abs(O)&&(h=3*O),h};return x[0]=r!==void 0?r*C[0]:L(c[0],c[1],C[0],C[1]),x[a-1]=s!==void 0?s*C[a-2]:L(c[a-2],c[a-3],C[a-2],C[a-3]),v=>{if(v<=e[0])return t[0]+x[0]*(v-e[0]);if(v>=e[a-1])return t[a-1];let N=0;for(;v>e[N+1];)N++;let O=(v-e[N])/c[N],p=O*O,h=p*O;return(2*h-3*p+1)*t[N]+(h-2*p+O)*c[N]*x[N]+(-2*h+3*p)*t[N+1]+(h-p)*c[N]*x[N+1]}}function nn(e,t,r){let s=e.length,a=[],c=[],C=r?r.slice():new Array(s).fill(null);for(let x=0;x<s-1;x++)a[x]=e[x+1]-e[x],c[x]=(t[x+1]-t[x])/a[x];for(let x=0;x<s;x++)if(C[x]==null){if(x===0||x===s-1){C[x]=0;continue}if(c[x-1]*c[x]<=0)C[x]=0;else{let L=2*a[x]+a[x-1],v=a[x]+2*a[x-1];C[x]=(L+v)/(L/c[x-1]+v/c[x])}}return x=>{if(x<=e[0])return t[0];if(x>=e[s-1])return t[s-1];let L=0;for(;x>e[L+1];)L++;let v=(x-e[L])/a[L],N=v*v,O=N*v;return(2*O-3*N+1)*t[L]+(O-2*N+v)*a[L]*C[L]+(-2*O+3*N)*t[L+1]+(O-N)*a[L]*C[L+1]}}function sr(e){return yo(e.map(t=>t[0]),e.map(t=>t[1]))}function sn(e,t,r,s){e.arcLengthDivisions=Math.max(e.arcLengthDivisions,4e3),e.needsUpdate=!0;let a=e.getLengths(),c=t.length,C=a[a.length-1],x=v=>{let N=v*(a.length-1),O=Math.floor(N);return O>=a.length-1?C:a[O]+(a[O+1]-a[O])*(N-O)},L=yo(t,t.map((v,N)=>x(N/(c-1))),r,s);return v=>e.getUtoTmapping(0,Math.min(C,Math.max(0,L(v))))}function ir(e,t,r,s,a,c){let C=e.shadow.camera,x=e.shadow.mapSize,L=(C.right-C.left)/x.x,v=(C.top-C.bottom)/x.y;a.set(0,1,0).cross(r).normalize(),c.copy(r).cross(a);let N=t.dot(a),O=t.dot(c);e.target.position.copy(t).addScaledVector(a,Math.round(N/L)*L-N).addScaledVector(c,Math.round(O/v)*v-O),e.position.copy(e.target.position).addScaledVector(r,s)}function Us({THREE:e,SITE_ROT:t,AUS:r,U_PER_M:s,C0:a,L0:c,spaceCam:C}){let f=Math.log(65e4),U=Math.log(a.distanceTo(r)/s),j=f,ve=r.clone().normalize(),he=ve.clone().negate(),Y=a.clone().sub(r).normalize(),D=a.distanceTo(r),ne=()=>new e.Vector3,te=new e.Quaternion,Q=new e.Quaternion,Ae=ne(),Ce=ne(),Ve=ne(),E=ne(),be=ne(),T=ne(),Me=ne(),R=ne(),le={},ke=null,Qe=null,pe=null,Ue=null,De=(Ke,de,q,S)=>{for(let k=0;k<60;k++){let P=(q+S)/2;Ke(P)<de?q=P:S=P}return(q+S)/2};function Oe(Ke){Ue=Ke;let{yA:de,yT:q,yX:S,yE:k,S:P}=Ue,X=.5,J=(-3*P(k)+4*P(k+X)-P(k+2*X))/(2*X);C(-1,Ae,E),C(P(k+X),Ce,E),C(P(k+2*X),Ve,E);let W=Ae.clone().multiplyScalar(-3).addScaledVector(Ce,4).addScaledVector(Ve,-1).divideScalar(2*X),I=W.dot(Y),G=Math.max(I,1e-6);le.dSdy=J,le.v0=W.length(),le.r0=I,le.r=G;let w=S+.46*(k-S),g=S+.64*(k-S),_=S+.82*(k-S),V=G/D,$=.4/(k-_);ke=yo([de,q,S,w,g,_,k],[125,170,290,4e4].map(Math.log).concat(U-1.4,U-.4,U),.7,V/$),le.yH=De(ke,f,de,k),R.copy(W).addScaledVector(Y,-I),T.copy(R).multiplyScalar((k-le.yH)/D);let ee=ge=>De(ke,Math.log(ge),de,k);Qe=yo([de,q,S,ee(1600),ee(7e3),ee(4e4)],[7.9,10.2,13.4,17.9,18.95,19.6],void 0,0),pe=yo([de,q,S,ee(1600),ee(3e4)],[0,.3,.52,.8,1],void 0,0),Object.assign(le,{yA:de,yT:q,yX:S,yM:w,yE:k,LAMH:f,LAM1:U,lamA:ke(de),yNight:ee(4e4),yG1:ee(3e4)})}function _e(Ke,de){let{yA:q,yE:S}=Ue,k=Math.min(Math.max(Ke,q),S),P=ke(k),X=Math.exp(P);if(de.lam=P,de.s=Ft((Ke-q)/(S-q)),de.fov=38,de.hour=Qe(k),de.g=Math.min(1,pe(k)),k<le.yH){let G=Jt(Ft((P-le.lamA)/(j-le.lamA))),w=e.MathUtils.lerp(-.08+.16*(k-q)/(S-q),t,G),g=e.MathUtils.degToRad(56+34*G);return de.look.set(0,0,-10*(1-G)),de.pos.set(Math.sin(w)*Math.cos(g),Math.sin(g),Math.cos(w)*Math.cos(g)).multiplyScalar(X).add(de.look),de.up.set(-Math.sin(w),0,-Math.cos(w)),de.world="site",de.dist=de.pos.length(),de.upk=G,de}let J=Ft((k-le.yH)/(S-le.yH)),W=J*J,I=W*J;return be.copy(ve).multiplyScalar(2*I-3*W+1).addScaledVector(Y,3*W-2*I).addScaledVector(T,I-W).normalize(),de.pos.copy(r).addScaledVector(be,X*s),Me.copy(c).sub(de.pos).normalize(),te.setFromUnitVectors(he,Me),Q.identity().slerp(te,Jt(Math.min(1,J*1.1))),de.look.copy(he).applyQuaternion(Q).multiplyScalar(X*s).add(de.pos),de.up.set(0,1,0),de.world="globe",de.dist=X,de.upk=1,de}return{layout:Oe,at:_e,k:le,LAMH:f,LAM1:U}}var lr=30.250453*Math.PI/180,ln=-13*Math.PI/180;function fr(e,t={}){let r=(e-13.1)*15*Math.PI/180,s=Math.sin(lr)*Math.sin(ln)+Math.cos(lr)*Math.cos(ln)*Math.cos(r),a=Math.asin(s),c=Math.atan2(-Math.sin(r),Math.tan(ln)*Math.cos(lr)-Math.sin(lr)*Math.cos(r));return t.sinE=s,t.el=a,t.az=c,t.x=Math.cos(a)*Math.sin(c),t.y=s,t.z=-Math.cos(a)*Math.cos(c),t}var Kl=.79,cr=(e,t,r)=>{let s=Math.min(1,Math.max(0,(e-t)/(r-t)));return s*s*(3-2*s)},ur=Math.log;function Is(e,t){let r=1+.3*(1-cr(e,.02,.45)),s=cr(-e,-.02,.12),a=1-.78*cr(t,ur(2e3),ur(4e4))*s,c=1+.66*Math.exp(-(((e-.0115)/(e>.0115?.016:.0135))**2)),C=1.05*r*a*c;return C+(Kl-C)*cr(t,ur(2e6),ur(9e6))}var ta=e=>{let t=(e%1009+1009)%1009;return(t*t*7+t*31+13)%1009/1009},It=(e,t,r)=>{let s=Math.min(1,Math.max(0,(e-t)/(r-t)));return s*s*(3-2*s)},hr=(e,t,r)=>e+(t-e)*r;var Yl=Math.PI/2,Ql=1.9,Gs=.25,za=4.5,cn=12,Ts=1.2,aa=(()=>{let e=[],t=0,r=0,s=(h,f,U,j,ve)=>{let he=Math.max(1,Math.round(Math.hypot(U-h,j-f)/Gs));for(let Y=0;Y<he;Y++)e.push(h+(U-h)*Y/he,f+(j-f)*Y/he,ve)},a=(h,f,U,j,ve,he)=>{let Y=Math.max(1,Math.round(Math.abs(ve-j)*U/Gs));for(let D=0;D<Y;D++){let ne=j+(ve-j)*D/Y;e.push(h+Math.cos(ne)*U,f+Math.sin(ne)*U,he)}};s(86,-420,86,-35,cn),a(78,-35,8,0,Math.PI/2,za),t=e.length/3,s(78,-27,-40,-27,za),a(-40,0,27,-Math.PI/2,-1.5*Math.PI,za),r=e.length/3,s(-40,27,78,27,za),a(78,35,8,-Math.PI/2,0,za),s(86,35,86,420,cn),e.push(86,420,cn);let c=e.length/3,C=new Float64Array(c),x=new Float64Array(c),L=new Float64Array(c),v=new Float64Array(c),N=new Float64Array(c),O=new Float64Array(c),p=new Float64Array(c);for(let h=0;h<c;h++)C[h]=e[h*3],x[h]=e[h*3+1],L[h]=e[h*3+2],h&&(v[h]=v[h-1]+Math.hypot(C[h]-C[h-1],x[h]-x[h-1]));for(let h=1;h<c;h++)L[h]=Math.min(L[h],Math.sqrt(L[h-1]**2+2*Ts*(v[h]-v[h-1])));for(let h=c-2;h>=0;h--)L[h]=Math.min(L[h],Math.sqrt(L[h+1]**2+2*Ts*(v[h+1]-v[h])));for(let h=1;h<c;h++)N[h]=N[h-1]+2*(v[h]-v[h-1])/(L[h]+L[h-1]);for(let h=0;h<c;h++){let f=Math.max(0,h-1),U=Math.min(c-1,h+1),j=Math.hypot(C[U]-C[f],x[U]-x[f]);O[h]=(C[U]-C[f])/j,p[h]=(x[U]-x[f])/j}return{n:c,X:C,Z:x,V:L,S:v,T:N,HX:O,HZ:p,sN:v[t],sS:v[r],len:v[c-1],T_DRIVE:N[c-1]}})(),ra=2,Xo=66,dr=Xo+2*ra,Zs=aa.T_DRIVE+dr,mr=Zs/4;dr>mr+14&&dr<2*mr-6||console.warn("yard.js: truck timetable out of its window",{DW:dr,HW:mr});var Ws=e=>{let t=aa,r=0,s=t.n-1;for(e=Math.min(t.len,Math.max(0,e));s-r>1;){let c=r+s>>1;t.S[c]<=e?r=c:s=c}let a=(e-t.S[r])/(t.S[s]-t.S[r]);return t.T[r]+(t.T[s]-t.T[r])*a},Js=0,fn=0,Zl=e=>{let t=aa,r=0,s=t.n-1;for(e=Math.min(t.T_DRIVE,Math.max(0,e));s-r>1;){let a=r+s>>1;t.T[a]<=e?r=a:s=a}return Js=r,fn=(e-t.T[r])/(t.T[s]-t.T[r]),t.S[r]+(t.S[s]-t.S[r])*fn};function Jl(e,t){let r=ra,s=e-(t-r);if(s<0)return e;if(s<2*r)return t-r+s-s*s/(4*r);let a=e-(t+r+Xo);return a<0?t:a<2*r?t+a*a/(4*r):e-Xo-2*r}var Rl=(e,t)=>{let r=ra,s=e-(t-r);if(s<0)return 1;if(s<2*r)return 1-s/(2*r);let a=e-(t+r+Xo);return a<0?0:a<2*r?a/(2*r):1},Rs=(e,t)=>(e%t+t)%t,vr=(e,t,r)=>{let s=(e-t)/(r-t);return s<=0||s>=1?0:6*s*(1-s)/(r-t)},_l=2.2,Hl=3,js=1.2,pr=(e,t)=>{let r=e.length,s=2*r-2,a=Rs(t,s);return e[a<r?a:s-a]},qs=(e,t,r)=>Math.atan2(-(pr(e,t)-pr(e,t+1)),r);function un(e,t,r,s,a){let c=s-r,C=t[1]-t[0],x=c/_l,L=Math.hypot(c,C)/Hl,v=x+L,N=Math.floor(e/v),O=e-N*v,p=pr(t,N),h=pr(t,N+1);if(O<x){let f=O/x;a.x=r+c*It(f,0,1),a.z=p,a.yaw=qs(t,N-1,c)*(1-It(O,0,js)),a.v=c*vr(f,0,1)/x}else{let f=(O-x)/L,U=It(f,0,1);a.x=s-c*U,a.z=p+(h-p)*U,a.yaw=qs(t,N,c)*It(O-x,0,js),a.v=Math.hypot(c,C)*vr(f,0,1)/L}}var El=[-14,-7,0,7,14],$l=[-14.5,-9.5,-4.5],ec=[27,32,37],Xs=.45,tc=.09,oc=[[0,3,-9.5],[0,3,9.5],[4,3,-12],[-2,1.5,9.5],[0,3,-9.5],[-2,3,11],[0,3,-9.5],[0,3,9.5]],oa=.5,Ks=.6,ac=2,rc=1,nc=.6,Ys=.35,sc=.3,to=10,ic=24,Qs=[.06,.07,.1,.3,.404,.42,.44,.455,.46,.484,.512,.54,.568,.596,.624,.652,.69,.72,.8,.85,.86,.95],lc=8e-4,cc=.0025,na=[[-60,-42],[60,-42],[-60,42],[20,33]];function _s(){let e=[0,1].map(()=>({on:!1,x:0,y:0,z:0,ph:0,sw:0,slew:0,boom:0,stick:0,load:!1,bayTruck:-1})),t=[0,1,2,3].map(()=>({on:!1,x:0,z:0,yaw:0,load:!1,fill:0,v:0,bay:!1})),r=[0,1].map(()=>({x:0,z:-29})),s={ex:e,tr:t,mix:r,dz:{on:!1,x:0,y:0,z:0,yaw:0,v:0},pump:{on:!1,bx:0,z:-29,C:[0,0,0]},crane:{slew:0,tr:0,drop:0},digOn:!1,xf:0,bay:0,pouring:!1,craneOn:!1,up:0,trucksOn:!1},a=new Float64Array(ic*to),c=new Float64Array(220),C=0,x=0,L=(q,S,k)=>{let P=C++*to;a[P]=1,a[P+1]=q,a[P+2]=S,a[P+8]=a[P+9]=k},v=(q,S,k,P,X,J,W,I=0)=>{let G=C++*to;a[G]=2,a[G+1]=q,a[G+2]=S,a[G+3]=Math.cos(k),a[G+4]=-Math.sin(k),a[G+5]=P+W+I,a[G+6]=X+W+I,a[G+7]=J+W,a[G+9]=Math.hypot(Math.max(a[G+5],a[G+6]),a[G+7])},N=(q,S,k,P,X,J,W,I)=>{v(q,S,k,P,X,J,W),a[(C-1)*to+5]+=I,a[(C-1)*to+9]=Math.hypot(Math.max(a[(C-1)*to+5],a[(C-1)*to+6]),a[(C-1)*to+7])},O=[new Float64Array(5),new Float64Array(5)];function p(q){let S=aa.sN+78,k=aa.sS- -40,P=O[0];P[0]=S-(q-1.64),P[2]=S-(q+15.5),P[1]=P[2]-22,P[3]=S-(q-15.5),P[4]=P[3]+22,P=O[1],P[0]=k+q+1.64,P[2]=k+q-15.5,P[1]=P[2]-22,P[3]=k+q+15.5,P[4]=P[3]+22}let h=(q,S)=>Rs(S-q*mr,Zs);function f(q,S,k){if(!s.trucksOn)return-1;for(let P=q;P<4;P+=2){let X=h(P,S);if(X>=k+ra+.2&&X+7<=k+ra+Xo-.2)return P}return-1}let U=q=>q*.37;function j(q,S){let k=S>.06&&S<.42,P=-32+It(S,.07,.36)*76;s.digOn=k,s.xf=P,C=0,s.trucksOn=S>.07&&S<.42,v(52,-45,0,9.15,9.15,3.6,oa),v(62,44,0,3.1,3.1,1.2,oa);for(let V=0;V<na.length;V++)L(na[V][0],na[V][1],2.7+oa);let X=It(S,.4,.47);s.up=X,s.craneOn=X>.01,s.craneOn&&v(-4,4,0,3,3,3,oa);let J=Math.min(7,Math.max(0,Math.floor((S-.47)/.028+.5))),W=S>.455&&S<.69;if(s.bay=J,s.pouring=W,s.pump.on=W,W){let V=-32+Math.floor(J/2)*16+8,$=oc[J];s.pump.bx=V;let ee=s.pump.C;ee[0]=V+$[0]+Math.sin(q*Xs)*$[1],ee[1]=-4+3.5,ee[2]=$[2]+Math.cos(q*Xs*.8)*2,v(V,-29,0,6.5,6.38,4.9,oa);for(let ge=0;ge<2;ge++)r[ge].x=V+12+ge*11,r[ge].z=-29,v(r[ge].x,-29,0,5.05,5.04,1.43,oa)}{let V=q*tc,$=s.crane;$.slew=-Math.PI/2+.5*(Math.sin(V)*.7+Math.sin(V*2.3)*.3),$.tr=12+(Math.sin(q*.13)*.5+.5)*36,$.drop=10+(Math.sin(q*.21)*.5+.5)*20}let I=Math.min(26,Math.max(-28,P-6));p(I);let G=Ws(O[0][0]),w=Ws(O[1][0]);for(let V=0;V<2;V++){let $=e[V],ee=V===1&&S>.8,ge=q/7+U(V),Se=Math.floor(ge),xe=ge-Se;$.on=k||V===1&&S>.8&&S<.95,$.ph=xe,$.sw=It(xe,.35,.55)*(1-It(xe,.7,.95)),$.x=ee?41:I,$.y=ee?-1:-4*It(S,.07,.12),$.z=V?13:-13;let ze=ee?-1:f(V,(Se-U(V))*7,V?w:G),me=$.sw,tt=V?-1:1;$.load=ze>=0,$.bayTruck=-1;let ut=.35-It(xe,0,.3)*.55,ot=1.05+It(xe,.05,.33)*.9;if($.load){let bt=It(me,0,.4);$.slew=me*tt*Yl,$.boom=hr(ut,1,bt),$.stick=-hr(ot,.6-It(xe,.55,.68)*.25,bt)}else $.slew=-me*tt*Ql,$.boom=hr(ut,.62,me),$.stick=-hr(ot,.9-It(xe,.55,.68)*.5,me);$.on&&L($.x,$.z,12)}x=C;for(let V=0;V<4;V++){let $=t[V],ee=O[V%2],ge=V%2?w:G,Se=h(V,q),xe=Jl(Se,ge),ze=Zl(xe),me=aa,tt=Js,ut=Math.min(me.n-1,tt+1),ot=fn;$.on=s.trucksOn;let bt=5.5*It(ze,ee[1],ee[2])*(1-It(ze,ee[3],ee[4])),Ot=5.5*(vr(ze,ee[1],ee[2])*(1-It(ze,ee[3],ee[4]))-It(ze,ee[1],ee[2])*vr(ze,ee[3],ee[4])),Dt=me.HX[tt]+(me.HX[ut]-me.HX[tt])*ot,Nt=me.HZ[tt]+(me.HZ[ut]-me.HZ[tt])*ot,Ut=Math.hypot(Dt,Nt)||1,Pt=Nt/Ut,se=-Dt/Ut;$.x=me.X[tt]+(me.X[ut]-me.X[tt])*ot+Pt*bt,$.z=me.Z[tt]+(me.Z[ut]-me.Z[tt])*ot+se*bt,$.yaw=Math.atan2(-(Nt/Ut+se*Ot),Dt/Ut+Pt*Ot),$.v=(me.V[tt]+(me.V[ut]-me.V[tt])*ot)*Rl(Se,ge),$.bay=bt>.01;let ce=ge+ra,at=ce+Xo;if(Se<ce)$.fill=0;else if(Se>at)$.fill=1;else{let rt=V%2,nt=U(rt),He=q-(Se-ce),u=Math.ceil((He+.2)/7+nt),A=Math.floor((He+Xo-.2)/7+nt)-1,M=Math.floor(q/7+nt-.62);$.fill=A>=u?Math.min(1,Math.max(0,(M-u+1)/(A-u+1))):1}$.load=$.fill>.01,$.bay&&e[V%2].on&&(e[V%2].bayTruck=V),$.on&&N($.x,$.z,$.yaw,4.95,4.84,1.43,Ks,rc*$.v+1.5)}let g=s.dz,_=!0;S<.1?(un(q,El,-3,27,g),g.y=0):S>.3&&S<.44?(un(q,$l,-26,9,g),g.y=-4):S>.86?(un(q,ec,-42,6,g),g.y=0):(_=!1,g.x=g.z=g.v=g.y=g.yaw=0),g.on=_,_&&v(g.x,g.z,g.yaw,2.92,2.45,1.76,Ks,ac*g.v+2)}function ve(q,S,k){let P=q*to,X=S-a[P+1],J=k-a[P+2];if(a[P]===1)return Math.hypot(X,J)-a[P+8];let W=a[P+3],I=a[P+4],G=X*W+J*I,w=J*W-X*I,g=Math.max(-a[P+6]-G,G-a[P+5]),_=Math.abs(w)-a[P+7];return Math.hypot(Math.max(g,0),Math.max(_,0))+Math.min(Math.max(g,_),0)}let he=(q,S,k,P)=>{let X=q*to,J=a[X+9]+P;return Math.abs(S-a[X+1])<J&&Math.abs(k-a[X+2])<J},Y=0,D=0;function ne(q,S){let k=q*to,P=Y-a[k+1],X=D-a[k+2];if(a[k]===1){let ee=Math.hypot(P,X),ge=ee>1e-6?(a[k+8]+S)/ee:0;Y=a[k+1]+(ee>1e-6?P*ge:a[k+8]+S),D=a[k+2]+X*ge;return}let J=a[k+3],W=a[k+4],I=a[k+5],G=a[k+6],w=a[k+7],g=P*J+X*W,_=X*J-P*W,V,$;if(g<-G||g>I||Math.abs(_)>w){let ee=Math.min(I,Math.max(-G,g)),ge=Math.min(w,Math.max(-w,_)),Se=Math.hypot(g-ee,_-ge)||1;V=ee+(g-ee)/Se*S,$=ge+(_-ge)/Se*S}else{let ee=I-g,ge=g+G,Se=w-_,xe=_+w,ze=Math.min(ee,ge,Se,xe);V=g,$=_,ze===ee?V=I+S:ze===ge?V=-G-S:ze===Se?$=w+S:$=-w-S}Y=a[k+1]+V*J-$*W,D=a[k+2]+V*W+$*J}function te(q){for(let S=0;S<4;S++){let k=!1;for(let P=0;P<x;P++)he(P,Y,D,q)&&ve(P,Y,D)<q&&(ne(P,q),k=!0);if(!k)break}}function Q(q){for(let S=0;S<6;S++){let k=!1;for(let P=0;P<C;P++)he(P,Y,D,q)&&ve(P,Y,D)<q&&(ne(P,q),k=!0);if(!k)break}}let Ae=new Float64Array(5),Ce=new Float64Array(5),Ve=46,E=-33.25;function be(q,S,k,P){let X=ta(q*31+S*7),J=ta(q*17+S*3+5),W,I,G=0,w=ta(q*29+S*11)*6.2832;if(q<26&&k>.44&&k<.72){let g=Math.min(7,s.bay+(q%3===0?1:0));W=-32+Math.floor(g/2)*16+2+X*12,I=(g%2?2:-17)+J*15,G=-4}else if(q<26&&k>=.72){let g=((q*7+S)%78+78)%78;g>39&&(g=78-g);let _=Math.floor(g/5),V=_%2?4-g%5:g%5;W=-28+_*8+(X-.5)*3,I=-16+V*8+(J-.5)*3,G=-4+(k>.85&&W<0?3.75:0)}else if(q<34&&s.digOn){let g=e[q%2?0:1],_=(g.z<0?1:-1)*(.05+X*.55),V=12+1.5+J*3.5;W=g.x+Math.cos(_)*V,I=g.z+Math.sin(_)*V,w=Math.atan2(-(g.z-I),g.x-W)}else W=Ve+(ta(q*5+9)-.5)*13+(X-.5)*12+6.5,I=E+(J-.5)*6.5;Y=W,D=I,te(nc),P[0]=Y,P[1]=G,P[2]=D,P[3]=w}let T=q=>q-Math.round(q/6.2832)*6.2832;function Me(q){let S=1;for(let k=0;k<Qs.length;k++)S=Math.min(S,It(Math.abs(q-Qs[k]),lc,cc));return S}let R=new Float64Array(12),le=new Float64Array(12),ke=new Float64Array(12),Qe=new Float64Array(8),pe=new Float64Array(8),Ue=new Uint8Array(8),De=new Uint8Array(8),Oe=2;function _e(q,S,k,P,X,J){let W=q*to,I=a[W+9]+J,G=a[W+1],w=a[W+2];if(Math.max(S,P)<G-I||Math.min(S,P)>G+I||Math.max(k,X)<w-I||Math.min(k,X)>w+I)return!1;let g=Math.min(160,Math.ceil(Math.hypot(P-S,X-k)*4));for(let _=0;_<=g;_++)if(ve(q,S+(P-S)*_/g,k+(X-k)*_/g)<J)return!0;return!1}function Ke(q,S,k,P){Oe=2,R[0]=q,le[0]=S,R[1]=k,le[1]=P;for(let X=0;X<x;X++){if(!_e(X,q,S,k,P,.45))continue;let J=X*to,W=a[J+1],I=a[J+2],G=((a[J]===1?a[J+8]:Math.hypot(Math.max(a[J+5],a[J+6]),a[J+7]))+1)/.9239,w=2*G*.3827;for(let Se=0;Se<8;Se++){let xe=Se*.7854+.3927;Qe[Se]=W+Math.cos(xe)*G,pe[Se]=I+Math.sin(xe)*G,Ue[Se]=_e(X,q,S,Qe[Se],pe[Se],.45)?0:1,De[Se]=_e(X,Qe[Se],pe[Se],k,P,.45)?0:1}let g=1e9,_=-1,V=0,$=1;for(let Se=0;Se<8;Se++)if(Ue[Se]){for(let xe=0;xe<8;xe++)if(De[xe])for(let ze=-1;ze<=1;ze+=2){let me=ze>0?(xe-Se+8)%8:(Se-xe+8)%8,tt=Math.hypot(Qe[Se]-q,pe[Se]-S)+me*w+Math.hypot(k-Qe[xe],P-pe[xe]);tt<g&&(g=tt,_=Se,V=xe,$=ze)}}if(_<0)return;let ee=1,ge=_;for(R[0]=q,le[0]=S;R[ee]=Qe[ge],le[ee]=pe[ge],ee++,ge!==V;)ge=(ge+$+8)%8;R[ee]=k,le[ee]=P,Oe=ee+1;return}}function de(q,S){let k=Me(S);for(let P=0;P<44;P++){let X=6+6*ta(P*13+3),J=ta(P*7+1),W=Math.floor(q/X+J),I=(q/X+J-W)*X;be(P,W-1,S,Ae),be(P,W,S,Ce),Ke(Ae[0],Ae[2],Ce[0],Ce[2]),ke[0]=0;for(let ot=1;ot<Oe;ot++)ke[ot]=ke[ot-1]+Math.hypot(R[ot]-R[ot-1],le[ot]-le[ot-1]);let G=Ce[1]-Ae[1],w=Math.hypot(ke[Oe-1],G),g=Math.min(5,Math.max(1.3,w/(.7*X))),_=w>.02?Math.min(w/g,.95*X):0,V=_>0?Math.min(1,I/_):1,$=V*ke[Oe-1],ee=1;for(;ee<Oe-1&&ke[ee]<$;)ee++;let ge=ke[ee]-ke[ee-1],Se=ge>1e-9?($-ke[ee-1])/ge:1,xe=R[ee]-R[ee-1],ze=le[ee]-le[ee-1],me=_>0?Math.atan2(-ze,xe):Ce[3];_>0&&I<.5&&(me+=T(Ae[3]-me)*(1-It(I,0,.5))),I>_&&(me+=T(Ce[3]-me)*It(I-_,0,.8)),Y=R[ee-1]+xe*Se,D=le[ee-1]+ze*Se,Q(Ys);let tt=k;for(let ot=0;ot<C&&tt>0;ot++)he(ot,Y,D,Ys)&&ve(ot,Y,D)<sc&&(tt=0);let ut=P*5;c[ut]=Y,c[ut+1]=Ae[1]+G*V,c[ut+2]=D,c[ut+3]=me,c[ut+4]=tt}}return{M:s,Z:a,crew:c,machines:j,crewStep:de,zsd:ve,get nZ(){return C},get nS(){return x}}}var La={lat:30.250453,lon:-97.719913},xr=17*Math.PI/180,Pa=400,sa=180,Po=140,gr=164/11,Lo=4;var fc=e=>`
float Hh(float n){ float a=mod(n,1009.); return mod(a*a*7.+a*31.+13.,1009.)/1009.; }
float hwX(float k){ return mod(k,4.)==0.?11.:6.5; } float hwZ(float m){ return mod(m,5.)==0.?11.:6.5; }
float h21(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
float vn(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
${e?`${rr}
float fb(vec2 p){ return nzFb(p); }`:"float fb(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*vn(p); p*=2.03; a*=.5; } return v; }"}
float sdBox(vec2 p, vec2 c, vec2 h){ vec2 q=abs(p-c)-h; return length(max(q,0.))+min(max(q.x,q.y),0.); }
float cov(float d, float w){ return clamp(0.5-d/max(w,1e-3),0.,1.); }   // anti-aliased coverage of a signed distance
vec4 cubicW(float v){ float v2=v*v, v3=v2*v; return vec4(1.-3.*v+3.*v2-v3, 4.-6.*v2+3.*v3, 1.+3.*v+3.*v2-3.*v3, v3)/6.; }
float bicubicR(sampler2D t, vec2 uv, vec2 res){   // B-spline from 4 bilinear taps: low-res maps stay round up close
  uv=uv*res-.5; vec2 f=fract(uv); uv-=f; vec4 xc=cubicW(f.x), yc=cubicW(f.y);
  vec4 c=uv.xxyy+vec2(-.5,1.5).xyxy, sw=vec4(xc.xz+xc.yw, yc.xz+yc.yw), o=(c+vec4(xc.yw,yc.yw)/sw)/res.xxyy;
  float a=texture2D(t,o.xz).r, b=texture2D(t,o.yz).r, d=texture2D(t,o.xw).r, e=texture2D(t,o.yw).r;
  return mix(mix(e,d,sw.x/(sw.x+sw.y)), mix(b,a,sw.x/(sw.x+sw.y)), sw.z/(sw.z+sw.w)); }
`,hc=e=>`
vec2 toGeo(vec2 p){ return vec2(p.x*uRot.x-p.y*uRot.y, p.x*uRot.y+p.y*uRot.x); }
float orthoW(vec2 g){ vec2 a=abs(g); return uOrthoOn*(1.-smoothstep(${Pa-90}.,${Pa-4}.,max(a.x,a.y))); }
vec3 ortho(vec2 g){ vec3 c=texture2D(tOrtho,vec2(g.x/${2*Pa}.+.5,.5-g.y/${2*Pa}.)).rgb;
  vec3 l=texture2D(tOrthoL,vec2(g.x/${2*e}.+.5,.5-g.y/${2*e}.)).rgb; vec2 a=abs(g);
  return mix(c,l,uOrthoLOn*(1.-smoothstep(${(e*.85).toFixed(1)},${e-2}.,max(a.x,a.y)))); }
// round feathers, never square: each photo hands over to the next one out well inside its own edge
float circW(vec2 g, float hf){ return 1.-smoothstep(.55*hf,.95*hf,length(g)); }
vec4 photoLayers(vec2 g){
  float wc=uOrthoCOn*circW(g,40000.), wb=uOrthoBOn*circW(g,4000.), wa=uOrthoOn*circW(g,${Pa}.);
  vec3 c=texture2D(tOrthoC,vec2(g.x/80000.+.5,.5-g.y/80000.)).rgb;
  c=mix(c,texture2D(tOrthoB,vec2(g.x/8000.+.5,.5-g.y/8000.)).rgb,wb); c=mix(c,ortho(g),wa);
  return vec4(c,max(wc,max(wb,wa))); }
// night over the photo: sodium/LED lamps dropped on the photo's own asphalt (dark, unsaturated pixels), one candidate per 18 m cell
vec3 orthoNight(vec2 g, float w){
  vec2 c=floor(g/18.), j=vec2(h21(c),h21(c+7.3))*.7+.15, dp=(fract(g/18.)-j)*18.;
  vec3 s=ortho((c+j)*18.); float lum=dot(s,vec3(.3,.5,.2)), sat=max(s.r,max(s.g,s.b))-min(s.r,min(s.g,s.b));
  float road=smoothstep(.2,.1,lum)*smoothstep(.015,.04,lum)*(1.-smoothstep(.03,.07,sat))*step(.2,h21(c+3.1));
  float r=max(.7,w), d=length(dp);
  vec3 lamp=mix(vec3(1.,.62,.28),vec3(.95,.95,1.),step(.7,h21(c+9.)));
  // warm windows: bright-roof pixels near a lamp glow faintly
  return lamp*road*(smoothstep(r,0.,d)*1.6*.49/(r*r)+.05*smoothstep(10.,0.,d));
}`,Hs=e=>`{
  vec2 bp=vLoc.xz; float bw=max(length(fwidth(bp)),1e-3), fade=1.-smoothstep(.15,.9,bw);   // only where it can resolve
  if(fade>0.){
    float e=.18; vec2 ex=vec2(e,0.), ez=vec2(0.,e);
    #define BH(q) (dot(ortho(toGeo(q)),vec3(.3,.5,.2))*.9*uOrthoOn+fb((q)*1.6)*.1+vn((q)*6.)*.025)
    float gx=(BH(bp+ex)-BH(bp-ex))/(2.*e), gz=(BH(bp+ez)-BH(bp-ez))/(2.*e);
    #undef BH
    normal=normalize(normal+(viewMatrix*vec4(-gx,0.,-gz,0.)).xyz*${e}*fade);
  } }`;function Es({THREE:e,scene:t,renderer:r,sunLight:s,hemi:a,ORIGIN:c,earthU:C,ortho:x={},nz:L=null}){let v=fc(!!L),N=x.lotHalf||200,O=hc(N),p=new e.Group;p.position.copy(c),p.visible=!1,t.add(p);let h={uG:{value:0},uNight:{value:0},uT:{value:0},uWork:{value:0},uSunL:{value:new e.Vector3(0,1,0)},uOrigin:{value:c.clone()},tMap:C.tMap,tLights:C.tLights,uLL:{value:new e.Vector2(La.lat,La.lon)},uDig:{value:0},uPile:{value:0},uBack:{value:0},uClear:{value:0},uProg:{value:0},tOrtho:{value:null},uOrthoOn:{value:0},tOrthoL:{value:null},uOrthoLOn:{value:0},tOrthoB:{value:null},uOrthoBOn:{value:0},tOrthoC:{value:null},uOrthoCOn:{value:0},uRot:{value:new e.Vector2(Math.cos(xr),Math.sin(xr))}};L&&(h.tNz={value:L});{let M=new e.DataTexture(new Uint8Array([90,80,66,255]),1,1);M.needsUpdate=!0,h.tOrtho.value=M,h.tOrthoL.value=M}{let M=new e.DataTexture(new Uint8Array([70,72,60,255]),1,1);M.needsUpdate=!0,h.tOrthoB.value=M,h.tOrthoC.value=M}let f={},U=500,j=(M,b,d,F=!1)=>M?Do(e,M,{flipY:!0,colorSpace:e.SRGBColorSpace}).then(m=>{if(m.anisotropy=8,m.needsUpdate=!0,r&&r.initTexture)try{r.initTexture(m)}catch{}return h[b].value=m,F?f[d]=performance.now():h[d].value=1,!0},()=>!1):Promise.resolve(!1),ve=Promise.all([j(x.lot,"tOrthoL","uOrthoLOn"),j(x.site,"tOrtho","uOrthoOn")]),he=Promise.all([ve,j(x.km8,"tOrthoB","uOrthoBOn",!0),j(x.km80,"tOrthoC","uOrthoCOn",!0)]),Y=0,D=(M,b,d,F,m,K,oe,Z,H)=>{let we="tfsite"+Y++;return M.customProgramCacheKey=()=>we,M.onBeforeCompile=st=>{Object.assign(st.uniforms,h),st.vertexShader=`uniform vec3 uOrigin; uniform float uDig,uPile,uBack; varying vec3 vLoc;
`+v+b+`
`+st.vertexShader,Z&&(st.vertexShader=st.vertexShader.replace("#include <beginnormal_vertex>",Z)),st.vertexShader=st.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
`+d+`
vLoc=(modelMatrix*vec4(transformed,1.)).xyz-uOrigin;`),st.fragmentShader=`uniform float uG,uNight,uT,uWork,uClear,uProg,uOrthoOn,uOrthoLOn,uOrthoBOn,uOrthoCOn; uniform vec3 uSunL; uniform sampler2D tMap,tLights,tOrtho,tOrthoL,tOrthoB,tOrthoC; uniform vec2 uLL,uRot; varying vec3 vLoc;
`+v+O+F+`
`+st.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+m).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
`+K).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
`+oe).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
`+(H||""))},M},ne=`
  vec3 SOD=vec3(1.,.58,.24);
  vec2 llUv(vec2 p){ float lat=uLL.x-p.y/110574., lon=uLL.y+p.x/(111320.*cos(radians(uLL.x))); return vec2((lon+180.)/360.,(lat+90.)/180.); }
  // one house slot: returns roof coverage and fills colour/height; painted only outside the 3D ring
  float house(vec2 lc, float ci, float cj, float row, out vec3 roof, out float ht, out vec2 porch, out float pool, out vec2 poolC, float w){
    float s=floor((lc.x+82.)/${gr.toFixed(6)}); roof=vec3(0.); ht=0.; pool=0.; porch=vec2(1e5); poolC=vec2(1e5);
    if(s<0.||s>10.) return 0.;
    float n=ci*157.+cj*311.+row*71.+s*13.+500.;
    if(Hh(n)>0.92) return 0.;
    float cx=-82.+(s+.5)*${gr.toFixed(6)}, front=row<.5? -70.+hwZ(cj-1.) : 70.-hwZ(cj), dir=row<.5?1.:-1.;
    float hw=4.5+Hh(n+1.)*1.75, hd=5.+Hh(n+2.)*2., set=7.+Hh(n+3.)*3.;
    vec2 c=vec2(cx, front+dir*(set+hd));
    float r=Hh(n+7.); roof=r<.55?vec3(.045+Hh(n+9.)*.03):r<.8?vec3(.26,.27,.28):vec3(.07,.05,.035);
    ht=Hh(n+8.)<.35?8.5:6.;
    porch=vec2(cx, front+dir*(set-1.));
    if(Hh(n+5.)<.28){ pool=1.; poolC=vec2(cx+(Hh(n+6.)-.5)*4., c.y+dir*(hd+6.5)); }
    return cov(sdBox(lc,c,vec2(hw,hd)),w);
  }
  void groundShade(vec2 p, float w, out vec3 alb, out float rough, out vec3 emit){
    vec2 G=toGeo(p);   // geographic metres from the site (x east, z south): real landmarks are placed in this frame
    vec2 uv=llUv(G);
    vec3 M=texture2D(tMap,uv).rgb;
    float li=clamp((bicubicR(tLights,uv,vec2(2048.,1024.))-.10)/.8,0.,1.), lg=max(textureLod(tLights,uv,3.).r-.07,0.);
    vec3 macroL=SOD*(pow(li,1.35)*2.6+lg*lg*.9);
    alb=M; rough=1.; emit=macroL*uNight;
    if(w>400.) return;
    // ---------------- night city LOD (w ~1..360 m/px): energy-conserving lights whose area mean is macroL.
    // Every component below is normalised to an area mean of 1, so S averages to 1 and Lc to macroL at any w;
    // dots and lines get wider and dimmer as the pixel grows (gaussian sigma >= pixel) and fade to their mean once
    // they would overlap their neighbours. Everything converges to exactly macroL by w=360.
    float mL=dot(macroL,vec3(.3,.5,.2));
    float dens=smoothstep(.02,1.3,mL);                    // 0 rural .. 1 core, from the real lights map
    float sg0=.75*w;                                       // pixel footprint as a gaussian sigma
    vec3 LED=vec3(.62,1.14,3.), LEDm=vec3(.7)+.3*LED;      // white LED relative to sodium (same luminance), and the 70/30 mix
    // each component has area mean 1; its weight drops once it has faded to its mean, so the energy moves to whatever is
    // still resolved at this w (sum of weights renormalised -> the mean stays 1, but the frame isn't a flat haze)
    vec3 S=vec3(.04); float W=.04;                         // unresolved sky glow
    // jittered point lights at three nested scales: houses/lots (45 m), blocks of shops (260 m), malls/campuses (1.5 km)
    for(int i=0;i<3;i++){
      float fi=float(i), c=i==0?45.:i==1?260.:1500., r=i==0?4.:i==1?12.:45., a=i==0?.30:i==1?.21:.10;
      float pr=i==0?mix(.12,.9,dens):i==1?mix(.08,.75,dens):mix(.05,.6,dens);
      vec2 cid=floor(p/c), dc=p-(cid+.2+.6*vec2(h21(cid+fi*17.3),h21(cid.yx+fi*5.1+.7)))*c;
      float hs=h21(cid*1.37+fi*3.9+.11), bb=fract(hs*37.17), b=.3+1.4*bb*bb;
      float sg=max(r,sg0), dotv=step(hs,pr)*b*exp(-dot(dc,dc)/(sg*sg))*r*r/(sg*sg);
      float mean=pr*.7667*3.1416*r*r/(c*c), f=smoothstep(.07*c,.18*c,sg);
      vec3 tint=(i==2||fract(hs*91.7)<.7?vec3(1.):LED)/LEDm;
      a*=(1.-.92*f)*(i==0?1.:i==1?smoothstep(.7,3.,w):smoothstep(5.,20.,w));   // big clusters only once they read as points
      S+=a*mix(dotv/mean*tint,vec3(1.),f); W+=a;
    }
    // residential streets on the real block grid: streetlights every 36 m, uneven per block edge, some edges dark
    vec2 uS=p/vec2(${sa}.,${Po}.), dS=abs(fract(uS)-.5)*vec2(${sa}.,${Po}.);
    float hS=3., sgS=max(hS,sg0), sa=max(1.5,sg0);
    float gX=h21(vec2(floor(uS.x),floor(uS.y+.5))+.37), gZ=h21(vec2(floor(uS.x+.5),floor(uS.y))+5.71);
    float segX=step(.18,gX)*(.4+1.2*fract(gX*13.1)), segZ=step(.18,gZ)*(.4+1.2*fract(gZ*13.1));
    float ddX=mod(p.y,36.)-18., ddZ=mod(p.x,36.)-18., fa=smoothstep(4.,9.,sa), dn=36.*1.5/(1.7725*sa);
    float dotX=mix(exp(-ddX*ddX/(sa*sa))*dn,1.,fa), dotZ=mix(exp(-ddZ*ddZ/(sa*sa))*dn,1.,fa);
    float Lst=(exp(-dS.x*dS.x/(sgS*sgS))*segX*dotX+exp(-dS.y*dS.y/(sgS*sgS))*segZ*dotZ)*hS/sgS;
    float mSt=1.7725*hS*(1./${sa}.+1./${Po}.)*.82;
    float fS=smoothstep(.05*${Po}.,.13*${Po}.,sgS), aS=.14*(1.-.92*fS); S+=aS*mix(Lst/mSt,1.,fS); W+=aS;
    // arterials: a noise-warped ~1.25 km grid plus a sparser diagonal family, broken into uneven lit segments
    vec2 q=p+420.*(vec2(vn(p*.0007+1.3),vn(p*.0007+7.9))-.5);
    vec2 uA=q/vec2(1290.,1210.)+vec2(.31,.17), dA=abs(fract(uA)-.5)*vec2(1290.,1210.);
    float uD=dot(q,vec2(.82,.57))/2900.+.4, dD=abs(fract(uD)-.5)*2900.;
    float aX=h21(vec2(floor(uA.x),floor(uA.y*1.7))+2.3), aZ=h21(vec2(floor(uA.x*1.7),floor(uA.y))+8.9), aD=h21(vec2(floor(uD),floor(dot(q,vec2(-.57,.82))/1800.))+4.4);
    aX=step(.15,aX)*(.5+fract(aX*7.3)); aZ=step(.15,aZ)*(.5+fract(aZ*7.3)); aD=step(.4,aD)*(.5+fract(aD*7.3));
    aX*=smoothstep(.15,.6,vn(vec2(q.y/2100.,floor(uA.x)*3.1))); aZ*=smoothstep(.15,.6,vn(vec2(q.x/2100.,floor(uA.y)*3.1+40.))); // lit stretches come and go
    float hA=9., sgA=max(hA,sg0);
    float LA=(exp(-dA.x*dA.x/(sgA*sgA))*aX+exp(-dA.y*dA.y/(sgA*sgA))*aZ+exp(-dD*dD/(sgA*sgA))*aD)*hA/sgA;
    float mA=1.7725*hA*((1./1290.+1./1210.)*.85*.6+.6/2900.);
    float fA=smoothstep(.1*1250.,.24*1250.,sgA), aA=.15*(1.-.85*fA); S+=aA*mix(LA/mA,1.,fA); W+=aA;
    // freeways: I-35 (matches the detail layer), MoPac, US-183, SH-71, US-290; packed headlights, brightest per metre
    float hH=24., sgH=max(hH,sg0);
    float h1=abs(G.x+1700.+40.*sin(G.y/900.)), h2=abs(p.x+7900.+500.*sin(p.y/3100.+1.)),
          h3=abs(dot(p-vec2(2600.,0.),vec2(.876,.482))+150.*sin(dot(p,vec2(-.482,.876))/2000.)),
          h4=abs(p.y-7200.-300.*sin(p.x/2600.)), h5=abs(p.y+5600.+200.*sin(p.x/1900.));
    float LH=(exp(-h1*h1/(sgH*sgH))*1.3+exp(-h2*h2/(sgH*sgH))+exp(-h3*h3/(sgH*sgH))+exp(-h4*h4/(sgH*sgH))+exp(-h5*h5/(sgH*sgH))*.8)*hH/sgH;
    S+=.06*LH/(1.7725*hH/5000.); W+=.06; S/=W;
    // organic occupancy: lit clusters and dark pockets (mean ~1), Lady Bird Lake + greenbelt dark
    float oc=(.15+.85*smoothstep(.33,.6,fb(p*.0006+3.7))*(.4+1.2*vn(p*.0023+9.1)))/.57;
    float drN=abs(dot(G-vec2(0.,330.),vec2(.438,.899))+40.*sin(G.x/900.));   // Lady Bird Lake: ~300 m wide, running ENE just south of the site
    oc*=mix(.08,1.,smoothstep(150.,330.,drN));
    oc*=mix(1.,.2+1.6*smoothstep(.32,.62,fb(p*.00011+11.3)),1.-dens);   // ragged suburban edge instead of the map's round blob (mean ~1)
    // exposure-friendly gain: mid altitudes sit a bit under the map's mean (no brighter than macroL), reaching it by w~300
    float gL=smoothstep(1.1,5.77,log(w));
    vec3 Lc=macroL*mix(S*oc,vec3(1.),smoothstep(200.,360.,w))*mix(.12,1.,gL*gL);
    // a thin string of lights along the freeways out past the city edge (fades with the rest)
    Lc+=SOD*.05*LH*(1.-dens)*(1.-smoothstep(25000.,45000.,length(p)))*(1.-smoothstep(200.,360.,w))*mix(.12,1.,gL*gL);
    emit=Lc*uNight;
    if(w>8.) return;   // albedo/roughness below are fully the map's beyond w=8, so skip the detail layer
    // ---------------- detail layer
    float ci=floor(p.x/${sa}.+.5), cj=floor(p.y/${Po}.+.5);
    vec2 lc=p-vec2(ci*${sa}.,cj*${Po}.);
    float kx=lc.x>0.?ci:ci-1., kz=lc.y>0.?cj:cj-1.;
    float dX=${sa/2}.-abs(lc.x), dZ=${Po/2}.-abs(lc.y);          // distance to the street centrelines
    float hx=hwX(kx), hz=hwZ(kz);
    float nz=fb(p*.05), nz2=vn(p*.6);
    vec3 lawn=mix(vec3(.085,.11,.04),vec3(.17,.15,.075),smoothstep(.45,.75,nz))*(.85+.3*nz2);
    vec3 col=lawn; float rgh=1.; vec3 L=vec3(0.);
    float city=1.-smoothstep(14000.,22000.,length(G-vec2(-2300.,-600.)));
    // river (Lady Bird Lake) + greenbelt, I-35, downtown
    float dr=abs(dot(G-vec2(0.,330.),vec2(.438,.899))+40.*sin(G.x/900.));
    float park=1.-smoothstep(230.,320.,dr), water=cov(dr-150.,w);
    float dHwy=abs(G.x+1700.+40.*sin(G.y/900.));
    float down=1.-smoothstep(1100.,1500.,length(G-vec2(-2300.,-600.)));
    bool in3D=false; // the orthophoto now owns the near neighbourhood
    // blocks
    if(city>.01&&park<.99&&dHwy>40.){
      float hh=Hh(ci*157.+cj*311.);
      bool comm=(hh<.16||down>.5)&&!(ci==0.&&cj==0.);
      if(ci==0.&&cj==0.){ col=vec3(.42,.36,.27)*(.8+.4*nz); }
      else if(comm){
        // big flat roof + parking with stall lines
        float bw=40.+hh*120., bd=30.+Hh(floor(hh*999.))*30.; vec2 bc=vec2(-15.,-10.);
        float b=cov(sdBox(lc,bc,vec2(bw*.5,bd)),w);
        float stall=step(.9,fract(lc.x/2.7))*(1.-smoothstep(.3,1.2,w));
        vec3 park2=vec3(.04)+stall*.25;
        col=mix(park2,in3D?park2:vec3(.5,.5,.48)*(.9+.1*nz2),b);
        L+=vec3(1.,.9,.75)*.35*smoothstep(.6,.05,length(fract(lc/22.)-.5)*22.)*step(.5,h21(floor(lc/22.)+hh))*(1.-b);
        L+=vec3(1.,.8,.55)*.35*b*step(.6,Hh(floor(lc.x/6.)+floor(lc.y/6.)*13.+hh*500.));
        if(down>.5){ col=mix(col,vec3(.18,.19,.21),b); L+=vec3(1.,.82,.6)*1.4*b*step(.45,h21(floor(lc*.25)+hh)); }
      } else {
        float row=lc.y<0.?0.:1.;
        vec3 roof; float ht; vec2 porch,poolC; float pool;
        float hcov=house(lc,ci,cj,row,roof,ht,porch,pool,poolC,w);
        // drive + front walk
        float s=floor((lc.x+82.)/${gr.toFixed(6)}), cxs=-82.+(s+.5)*${gr.toFixed(6)};
        float drv=cov(sdBox(lc,vec2(cxs+3.,row<.5?-58.:58.),vec2(1.6,8.)),w)*step(0.,s)*step(s,10.);
        col=mix(col,vec3(.3,.29,.27),drv);
        if(pool>.5){ float pc=cov(sdBox(lc,poolC,vec2(3.6,1.9)),w), deck=cov(sdBox(lc,poolC,vec2(4.8,3.)),w);
          col=mix(col,vec3(.36,.34,.31),deck); col=mix(col,vec3(.03,.28,.36),pc); L+=vec3(.1,.35,.45)*pc*.25; }
        // fake shadow of the painted roof (offset away from the sun)
        vec2 so=-uSunL.xz/max(uSunL.y,.15)*ht;
        vec3 r2; float h2; vec2 p2,q2; float pl2;
        float shd=house(lc-so,ci,cj,row,r2,h2,p2,pl2,q2,w);
        if(!in3D){ col*=1.-.55*shd*smoothstep(0.,.2,uSunL.y); col=mix(col,roof*(.9+.2*nz2),hcov); }
        L+=vec3(1.,.7,.4)*1.6*smoothstep(1.4,.3,length(lc-porch))*step(.25,Hh(ci*7.+cj*13.+s+row*3.));
        // backyard trees, painted outside the 3D ring
        float vTr=vn(lc*.5);   // the trees' canopy wobble: the same for all three, hoisted out of the loop
        if(!in3D) for(int k=0;k<3;k++){
          float n=ci*157.+cj*311.+row*71.+s*13.+500.+float(k);
          if(Hh(n+10.)<.6){ vec2 tc=vec2(cxs+(Hh(n+20.)-.5)*12., (row<.5?-1.:1.)*(Hh(n+30.)*45.+12.)); float tr=3.+Hh(n+40.)*4.;
            float tt=cov(length(lc-tc)-tr*(.85+.25*vTr),w), ts=cov(length(lc-tc-so*.8)-tr,w);
            col*=1.-.5*ts*smoothstep(0.,.2,uSunL.y); col=mix(col,vec3(.03,.055,.02)*(.8+.4*nz2),tt); }
        }
      }
      // streets: asphalt, sidewalks, lane paint
      float road=cov(min(dX-hx+2.2,dZ-hz+2.2),w), walk=cov(min(dX-hx,dZ-hz),w);
      col=mix(col,vec3(.31,.3,.28),walk); col=mix(col,vec3(.035,.035,.038)*(.85+.3*nz2),road);
      float lw=1.-smoothstep(.15,.6,w);
      float art=step(10.,max(dX<hx?hx:0.,dZ<hz?hz:0.));
      float cl=dX<dZ?dX:dZ, along=dX<dZ?lc.y:lc.x;
      col+=road*lw*art*vec3(.45,.33,.05)*cov(abs(cl-.25)-.08,w*.5);
      col+=road*lw*vec3(.4)*cov(abs(cl-(art>.5?4.:0.))-.08,w*.5)*step(.5,fract(along/12.))*(art>.5?1.:.0);
      // streetlights every 36 m on the sidewalk
      float sl=smoothstep(.9,.1,length(vec2(cl-(dX<dZ?hx:hz)+1.,mod(along,36.)-18.)));
      L+=vec3(1.,.66,.32)*sl*1.6+vec3(1.,.6,.3)*.05*smoothstep(10.,0.,length(vec2(cl-(dX<dZ?hx:hz)+1.,mod(along,36.)-18.)))*road;
      // traffic: long-exposure trails at night, moving cars by day
      float lane=cl-1.9-(art>.5?1.8:0.);
      float trail=cov(abs(fract(cl/3.6)-.5)*3.6-.35,w)*road*step(cl,hx-2.2);
      float flow=smoothstep(.3,.8,vn(vec2(along*.02-uT*3.*sign(lc.x+lc.y),cl)))*(art>.5?1.:.15)*min(1.,.6/w);
      L+=mix(vec3(1.,.15,.06),vec3(1.,.95,.8),step(0.,dX<dZ?lc.x:lc.y))*trail*flow*1.4;
      // day traffic: a fixed pattern of cars sliding along each lane at street speed (one direction per side), on the film clock
      float aS=along-uT*(art>.5?13.:8.)*sign(dX<dZ?lc.x:lc.y), slot=floor(aS/9.), ln=floor(cl/3.6);
      float car=step(art>.5?.55:.88,h21(vec2(slot,ln)))*cov(sdBox(vec2(mod(aS,9.)-4.5,fract(cl/3.6)*3.6-1.8),vec2(0.),vec2(2.2,.9)),w)*road*step(cl,hx-2.5);
      float cc=h21(vec2(slot,ln+3.)); vec3 paint=cc<.3?vec3(.7):cc<.5?vec3(.35):cc<.7?vec3(.025):cc<.8?vec3(.15,.16,.18):cc<.9?vec3(.35,.03,.02):vec3(.03,.07,.2);
      col=mix(col,paint,car*(1.-uNight));
    }
    // highway: 10 lanes, packed trails
    if(dHwy<40.){ float lanes=cov(dHwy-36.,w); col=mix(col,vec3(.05),lanes); col=mix(col,vec3(.3),cov(abs(dHwy-18.)-.6,w));
      float tr=cov(abs(fract(dHwy/3.6)-.5)*3.6-.4,w)*lanes; L+=mix(vec3(1.,.15,.06),vec3(1.,.95,.8),step(0.,G.x+1700.))*tr*smoothstep(.2,.7,vn(vec2(p.y*.01-uT*4.,dHwy)))*1.6*min(1.,.6/w); }
    col=mix(col,mix(vec3(.04,.08,.03),vec3(.02,.04,.015),nz2),park*(1.-water)); col=mix(col,vec3(.012,.035,.035),water);
    // rural beyond the city: field patchwork
    if(city<.99){ vec2 fc=floor(p/vec2(420.,300.)); vec3 fld=mix(vec3(.16,.14,.08),vec3(.08,.1,.04),h21(fc))*(.85+.3*nz); col=mix(fld,col,city); L*=city; }
    // detail -> night city LOD
    vec3 Ln=mix(L*city,Lc,smoothstep(.8,2.5,w));
    alb=mix(col,M,smoothstep(1.5,8.,w));
    emit=Ln*uNight;
    rough=mix(rgh,1.,smoothstep(1.5,8.,w));
  }`,te=D(new e.MeshStandardMaterial({roughness:1,metalness:0,polygonOffset:!0,polygonOffsetFactor:2,polygonOffsetUnits:2}),"","",ne+`
vec3 gA; float gR; vec3 gE;`,`if(abs(vLoc.x)<74.8&&abs(vLoc.z)<54.8) discard; // the lot mesh owns this patch (the pit goes below the ground plane)
  float gw=max(length(fwidth(vLoc.xz)),1e-3); groundShade(vLoc.xz,gw,gA,gR,gE);
  { vec2 gq=toGeo(vLoc.xz); vec4 ph=photoLayers(gq); if(ph.a>0.){ gA=mix(gA,ph.rgb,ph.a); gR=mix(gR,.95,ph.a); }
    float ow=uOrthoOn*circW(gq,400.); if(ow>0.) gE=mix(gE,orthoNight(gq,gw)*uNight,ow*(1.-smoothstep(1.,3.,gw))); }
  diffuseColor.rgb=gA;`,"roughnessFactor=gR;","totalEmissiveRadiance+=gE;",null,Hs(.35)),Q=new e.Mesh(new e.PlaneGeometry(1,1).rotateX(-Math.PI/2),te);Q.position.y=-.06,Q.receiveShadow=!0,Q.frustumCulled=!1,p.add(Q);let Ae=`
  float pitH(vec2 p){
    vec2 q=abs(p)-vec2(32.,20.); float dr=max(q.x,q.y);
    float m=1.-smoothstep(-3.,0.,dr);
    float xf=-32.+uDig*76.;                             // the dig face sweeps west to east
    float f=smoothstep(xf,xf-7.,p.x);
    float h=-${Lo}.*m*f;
    // haul ramp up the east side
    float rx=clamp((p.x-30.)/22.,0.,1.), rm=(1.-smoothstep(4.5,7.,abs(p.y)))*step(29.,p.x)*step(p.x,52.);
    h=min(h,-${Lo}.*(1.-rx)*rm*smoothstep(.55,.9,uDig)*(1.-uBack));
    // ground topography outside the dig: gentle swales, a few windrows from grading, all easing to 0 at the lot edge
    float edge=(1.-smoothstep(62.,74.,abs(p.x)))*(1.-smoothstep(42.,54.,abs(p.y)));
    float topo=(fb(p*.022+3.)-.47)*1.6+(vn(p*.11)-.5)*.35+smoothstep(.55,1.,sin(p.y*.42+fb(p*.05)*4.))*.22;
    h+=topo*edge*(1.-m*f);
    // spoil pile
    float r=length((p-vec2(-52.,-38.))*vec2(1.,1.3));
    h+=uPile*7.*exp(-r*r/160.)*(.8+.4*vn(p*.15));
    return h;
  }`,Ce=D(new e.MeshStandardMaterial({roughness:1,metalness:0}),Ae,"transformed.y+=pitH(position.xz);",`
    float bayOf(vec2 p){ return floor((p.x+32.)/16.)*2.+(p.y<0.?0.:1.); }
    float pourT(float b){ return .47+b*.028; }
    vec3 lA; float lR; vec3 lE;`,`
    vec2 p=vLoc.xz; float w=max(length(fwidth(p)),1e-3);
    float nz=fb(p*.08), n2=vn(p*1.3), n3=vn(vec2(p.x*.9,p.y*.12)+7.);
    vec3 grass=mix(vec3(.09,.115,.04),vec3(.18,.16,.08),smoothstep(.4,.75,nz))*(.85+.3*n2);
    vec3 dirt=mix(vec3(.36,.3,.22),vec3(.46,.41,.33),smoothstep(.35,.65,nz))*(.9+.18*n2)*(1.-.14*smoothstep(.5,.75,n3));   // tracked clay over caliche, with tyre streaks   // tracked clay over caliche
    float cleared=smoothstep(.05,0.,nz-uClear*1.25+.1);
    vec3 col=mix(grass,dirt,cleared);
    { vec2 gq=toGeo(p); col=mix(col,ortho(gq)*(.95+.1*n2),orthoW(gq)); }   // the real lot from the 2019 flight
    float y=vLoc.y; float cut=smoothstep(-.3,-1.2,y);
    // fresh cut: the photo's own dirt, paler and drier (exposed caliche), streaked by bucket teeth, darker down the walls
    vec3 cal=vec3(.6,.56,.47)*(.85+.2*n2);
    { vec2 gq=toGeo(p); float ow=orthoW(gq); vec3 ph=ortho(gq+vec2(7.,3.)); float l=dot(ph,vec3(.3,.5,.2));
      vec3 photoCut=mix(vec3(l),ph,.55)*vec3(1.3,1.24,1.12)*(.8+.35*vn(vec2(p.x*2.5,p.y*.35)))*(.85+.25*n2);
      cal=mix(cal,photoCut,ow); }
    float wall=smoothstep(.2,.7,1.-abs(normalize(cross(dFdx(vLoc),dFdy(vLoc))).y));
    col=mix(col,cal*(1.-.3*wall),cut);
    // gate pad + haul road gravel
    float pad=step(55.,p.x)*step(abs(p.y),24.); col=mix(col,vec3(.33,.32,.3)*(.85+.25*n2),pad*cleared);
    float rough=1.; vec3 E=vec3(0.);
    // pit floor: gravel -> rebar -> concrete (wet, then cured), bay by bay
    if(abs(p.x)<31.&&abs(p.y)<19.&&y<-${Lo-.4}){
      float b=bayOf(p), tp=pourT(b), tg=tp-.11, tr=tp-.05;
      if(uProg>tg){ col=mix(col,vec3(.34,.33,.31)*(.8+.35*vn(p*3.)),smoothstep(tg,tg+.012,uProg)); }
      if(uProg>tr){ float lw=1.-smoothstep(.06,.25,w); vec2 g=abs(fract(p/.6)-.5);
        float bar=max(cov(g.x-.06,w),cov(g.y-.06,w)); col=mix(col,vec3(.22,.09,.04),smoothstep(tr,tr+.01,uProg)*mix(.45,bar,lw)); }
      if(uProg>tp){ float k=smoothstep(tp,tp+.008,uProg), cure=smoothstep(tp+.01,tp+.07,uProg);
        vec3 conc=mix(vec3(.1,.1,.1),vec3(.42,.41,.38)*(.9+.15*vn(p*.4)),cure);
        col=mix(col,conc,k); rough=mix(rough,mix(.25,.85,cure),k);
        vec2 jn=abs(fract((p+vec2(32.,0.))/vec2(16.,19.))-.5)*vec2(16.,19.);           // construction joints
        col*=1.-.5*k*max(cov(abs(jn.x-8.)-.06,w),cov(abs(p.y)-.06,w)); }
    }
    // pools of work light at night
    vec2 LT[4]; ${na.map(([M,b],d)=>`LT[${d}]=vec2(${M}.,${b}.);`).join(" ")}
    for(int i=0;i<4;i++){ float d=length(p-LT[i]); E+=col*vec3(1.,.93,.8)*.25*exp(-d*d/700.)*uWork; }
    lA=col; lR=rough; lE=E;
    diffuseColor.rgb=lA;`,"roughnessFactor=lR;","totalEmissiveRadiance+=lE;",`vec3 objectNormal; { float e=.6; vec2 p=position.xz;
      objectNormal=normalize(vec3(-(pitH(p+vec2(e,0.))-pitH(p-vec2(e,0.)))/(2.*e),1.,-(pitH(p+vec2(0.,e))-pitH(p-vec2(0.,e)))/(2.*e))); }
    #ifdef USE_TANGENT
      vec3 objectTangent = vec3( tangent.xyz );
    #endif`,Hs(.9)),Ve=new e.Mesh(new e.PlaneGeometry(150,110,150,110).rotateX(-Math.PI/2),Ce);Ve.receiveShadow=!0,p.add(Ve);let E=(M,b=.7,d=0,F)=>new e.MeshStandardMaterial({color:M,roughness:b,metalness:d,...F?{emissive:F}:{}}),be={yel:E(15774218,.5,.1),dark:E(1842204,.85),glass:E(1450540,.15,.4),white:E(15328991,.55),conc:E(12038824,.9),grey:E(8223607,.6,.3),orange:E(15229980,.5),blue:E(2775720,.6),ply:E(12613434,.8),rust:E(8010524,.9),green:E(2242602,.9),lamp:new e.MeshBasicMaterial({color:16777215}),drum:E(14210252,.4,.3)},T=(M,b,d,F,m=0,K=0,oe=0,Z)=>{let H=new e.Mesh(new e.BoxGeometry(M,b,d),F);return H.position.set(m,K,oe),H.castShadow=H.receiveShadow=!0,(Z||p).add(H),H},Me=(M,b,d,F,m,K,oe,Z="z")=>{let H=new e.CylinderGeometry(M,M,b,14);Z==="z"?H.rotateX(Math.PI/2):Z==="x"&&H.rotateZ(Math.PI/2);let we=new e.Mesh(H,d);return we.position.set(F,m,K),we.castShadow=!0,oe.add(we),we},R=new e.Matrix4,le=new e.Quaternion,ke=new e.Vector3,Qe=new e.Vector3,pe=new e.Vector3(0,1,0),Ue=new e.Vector3(1e-4,1e-4,1e-4),De=(M,b,d)=>{let F=Math.min(1,Math.max(0,(M-b)/(d-b)));return F*F*(3-2*F)},Oe=[],_e=new e.InstancedMesh(new e.IcosahedronGeometry(1,1),E(2044692,.95),Oe.length);_e.castShadow=_e.receiveShadow=!0,p.add(_e);{let M=[];for(let d=-75;d<75;d+=3)M.push([d+1.5,-55,0],[d+1.5,55,0]);for(let d=-55;d<55;d+=3)M.push([-75,d+1.5,1]),d>-32&&d<-6||d>18&&d<42||M.push([75,d+1.5,1]);let b=new e.InstancedMesh(new e.BoxGeometry(3,1.8,.08).translate(0,.9,0),be.green,M.length);M.forEach(([d,F,m],K)=>{R.compose(ke.set(d,0,F),le.setFromAxisAngle(pe,m?Math.PI/2:0),Qe.set(1,1,1)),b.setMatrixAt(K,R)}),b.castShadow=!0,p.add(b)}let Ke=[new e.PointLight(16773336,0,90,1.6),new e.PointLight(16773336,0,90,1.6)];Ke[0].position.set(-30,14,-10),Ke[1].position.set(30,14,10),Ke.forEach(M=>p.add(M));let{exA:de,exB:q,trucks:S,dozer:k,pump:P,mixers:X,crane:J,crew:W,towers:I,roofs:G}=hs({THREE:e,group:p,D:Lo,towers:na}),w=_s(),g=w.M,_=[];for(let M=-28;M<=28;M+=8)for(let b=-16;b<=16;b+=8)_.push([M,b]);let V=new e.InstancedMesh(new e.BoxGeometry(.75,1,.75).translate(0,.5,0),be.conc,_.length);V.castShadow=V.receiveShadow=!0,p.add(V);let $=[[-12,-4,8,6],[14,5,6,6]].map(([M,b,d,F])=>{let m=T(d,1,F,be.conc,M,-Lo,b);return m.geometry.translate(0,.5,0),m}),ee=[];for(let M=-28;M<28;M+=8)for(let b=-18;b<18;b+=9)ee.push([M+4,b+4.5]);let ge=new e.InstancedMesh(new e.BoxGeometry(7.8,.35,8.8),be.ply,ee.length);ge.castShadow=ge.receiveShadow=!0,p.add(ge);let Se={},xe=new e.Vector3,ze=new e.Color,me=new e.Color,tt=I[0].material.color.clone(),ut=e.MathUtils.degToRad(.1),ot=e.MathUtils.degToRad(2.5),bt=new e.Vector3,Ot=new e.Vector3(1,0,0),Dt=(M,b,d)=>{bt.subVectors(d,b);let F=bt.length();M.position.copy(b).add(d).multiplyScalar(.5),M.scale.set(F,1,1),M.quaternion.setFromUnitVectors(Ot,bt.normalize())},Nt=new e.Vector3,Ut=new e.Vector3,Pt=new e.Vector3,se=new e.Vector3,ce=new e.Vector3,at=new e.Vector3(0,1,0),rt=M=>ir(s,c,M,400,se,ce);function nt({g:M,t:b,hour:d}){for(let ae in f){let Be=Math.min(1,(performance.now()-f[ae])/U);h[ae].value=Be*Be*(3-2*Be),Be>=1&&delete f[ae]}let F=M,{sinE:m,el:K,az:oe}=fr(d,Se),Z=Math.round(.5*(K+ot+Math.sqrt((K-ot)**2+4e-4))/ut)*ut,H=Math.round(oe/ut)*ut;xe.set(Math.cos(Z)*Math.sin(H),Math.sin(Z),-Math.cos(Z)*Math.cos(H));let we=De(m,-.1,.12),st=1-we,Ie=1-De(m,.05,.5);h.uSunL.value.copy(xe),h.uNight.value=De(-m,-.02,.12),h.uT.value=b,h.uG.value=M,h.uProg.value=F,h.uWork.value=h.uNight.value*De(F,.03,.06),s.color.setRGB(1,.93-Ie*.25,.85-Ie*.45),s.intensity=3.2*De(m,-.02,.1),rt(xe),a.color.copy(ze.setRGB(.42,.58,1).lerp(me.setRGB(.06,.07,.12),st)),a.groundColor.setRGB(.42*we+.02,.34*we+.02,.24*we+.03),a.intensity=.6+.95*we;let Ge=h.uWork.value;Ke.forEach(ae=>ae.intensity=140*Ge),I[0].material.color.copy(tt).multiplyScalar(Ge),I.forEach(ae=>ae.visible=Ge>.002),h.uClear.value=De(F,0,.07),h.uDig.value=De(F,.07,.36),h.uPile.value=De(F,.08,.24)*(1-De(F,.3,.46))*.9+.1*De(F,.3,.46),h.uBack.value=De(F,.8,.93),Oe.forEach(([ae,Be,qe],Ct)=>{let gt=1-De(F,.005+Ct*.004,.02+Ct*.004);R.compose(ke.set(ae,qe*.55+1.6,Be),le.setFromAxisAngle(pe,Ct),gt>.01?Qe.set(qe*gt,qe*.55*gt,qe*gt):Ue),_e.setMatrixAt(Ct,R)}),_e.instanceMatrix.needsUpdate=!0,w.machines(b,F);for(let ae=0;ae<2;ae++){let Be=ae?q:de,qe=g.ex[ae];Be.g.visible=qe.on,Be.up.rotation.y=qe.slew,Be.boom.rotation.z=qe.boom,Be.stick.rotation.z=qe.stick,Be.g.position.set(qe.x,qe.y,qe.z),Be.g.rotation.y=0}for(let ae=0;ae<4;ae++){let Be=S[ae],qe=g.tr[ae];Be.g.visible=qe.on,Be.g.position.set(qe.x,0,qe.z),Be.g.rotation.y=qe.yaw,Be.load.visible=qe.load,Be.load.scale.y=.6+.4*qe.fill}{let ae=g.dz;k.visible=ae.on,ae.on&&(k.position.set(ae.x,ae.y,ae.z),k.rotation.y=ae.yaw)}let Pe=g.pouring;if(P.g.visible=P.s1.visible=P.s2.visible=P.hose.visible=X[0].g.visible=X[1].g.visible=Pe,Pe){let ae=g.pump.bx,Be=g.pump.C;P.g.position.set(ae,0,-29),Nt.set(ae,3.2,-29),Pt.set(Be[0],Be[1],Be[2]),Ut.copy(Nt).lerp(Pt,.45),Ut.y=16,Dt(P.s1,Nt,Ut),Dt(P.s2,Ut,Pt),Dt(P.hose,Pt,ke.copy(Pt).setY(-Lo+.2));for(let qe=0;qe<2;qe++){let Ct=X[qe];Ct.g.position.set(g.mix[qe].x,0,g.mix[qe].z),Ct.d.rotation.x=b*3+qe}}{let ae=g.up,Be=40*ae+.01,qe=g.crane;J.g.visible=ae>.01,J.mast.scale.y=Be,J.top.position.y=Be,J.top.visible=ae>.95,J.top.rotation.y=qe.slew,J.trolley.position.x=qe.tr,J.line.scale.y=qe.drop,J.line.position.y=-.8-qe.drop/2,J.hook.position.y=-1.2-qe.drop}_.forEach(([ae,Be],qe)=>{let Ct=Math.floor((ae+32)/16)*2+(Be<0?0:1),gt=De(F,.47+Ct*.028+.07,.47+Ct*.028+.12);R.compose(ke.set(ae,-Lo,Be),le.identity(),gt>.01?Qe.set(1,3.6*gt,1):Ue),V.setMatrixAt(qe,R)}),V.instanceMatrix.needsUpdate=!0,$.forEach((ae,Be)=>{let qe=De(F,.56+Be*.03,.98);ae.visible=qe>.01,ae.scale.y=Math.max(.01,13*qe)}),ee.forEach(([ae,Be],qe)=>{let Ct=De(F,.8+(ae+28)/56*.15+qe%4*.01,.84+(ae+28)/56*.15+qe%4*.01);R.compose(ke.set(ae,-.25,Be),le.identity(),Ct>.5?Qe.set(1,1,1):Ue),ge.setMatrixAt(qe,R)}),ge.instanceMatrix.needsUpdate=!0,w.crewStep(b,F);let je=w.crew;for(let ae=0;ae<44;ae++){let Be=ae*5,qe=je[Be+4];R.compose(ke.set(je[Be],je[Be+1],je[Be+2]),le.setFromAxisAngle(pe,je[Be+3]),qe>.01?Qe.set(qe,qe,qe):Ue),W.setMatrixAt(ae,R)}return W.instanceMatrix.needsUpdate=!0,{hour:d,prog:F,sinE:m,sunL:xe,night:h.uNight.value}}function He(M,b){let d=Math.max(4e3,b*12);Q.scale.set(d,1,d),Q.position.x=M.x,Q.position.z=M.z}let u=.05;async function A({next:M=()=>Promise.resolve(),alive:b=()=>!0}={}){let d=await us();if(!b())return null;let F=ds(e,fs(d,u)),m=0,K=0;try{for(let oe of G){if(await M(),!b())return null;m+=ms(oe,F),K++}}finally{for(let oe in F)F[oe].dispose()}return{machines:K,tris:m}}return{group:p,update:nt,follow:He,uniforms:h,D:Lo,ready:ve,readyAll:he,addShrouds:A}}var hn=Math.log,br=(e,t,r)=>{let s=Math.min(1,Math.max(0,(e-t)/(r-t)));return s*s*(3-2*s)},wr=17*Math.PI/180,dc=(e,t,r)=>r.set(e*Math.cos(wr)+t*Math.sin(wr),0,-e*Math.sin(wr)+t*Math.cos(wr)),$s=[{D:3900,nx:-.34,ny:.3,r:260,turn:240,v:3200,span:36,drift:50,T:7.5},{D:6800,nx:.34,ny:0,r:420,turn:-70,v:3200,span:60,drift:50,T:8.5},{D:5e3,nx:.5,ny:.55,alt:1600,hdg:172,v:1800,span:36,land:!0,drift:300,T:14},{D:7e3,nx:.75,ny:.8,alt:2300,hdg:175,v:1800,span:34,land:!0,drift:300,T:16},{D:4500,nx:-.6,ny:-.5,alt:2e3,hdg:352,v:2e3,span:36,drift:300,T:15,hi:!0},{D:14e3,nx:-.5,ny:.4,alt:9500,hdg:62,v:3e3,span:60,drift:300,T:13,hi:!0},{D:18e3,nx:.45,ny:-.3,alt:11300,hdg:258,v:3200,span:64,drift:300,T:12,hi:!0},{D:11e3,nx:-.2,ny:.6,alt:7200,hdg:128,v:2600,span:36,drift:300,T:15,hi:!0}],ei=[[-.5,0,-.12,0],[.5,0,-.12,1],[0,.03,-.52,2],[-.5,0,-.135,3],[.5,0,-.135,3],[0,.07,.02,4],[0,-.06,.06,4]],mc=[[-.11,-.04,.14,5],[.11,-.04,.14,5]],vc=`
uniform vec3 uC[8]; uniform vec3 uF[8]; uniform float uA[8]; uniform float uPh[8];
uniform float uT, uProj, uMin, uMax;
attribute float aId; attribute float aKind; attribute vec3 aOff;
varying vec3 vCol; varying float vK;
void main(){
  int i=int(aId+.5); vec3 f=uF[i], r=normalize(cross(f,vec3(0.,1.,0.))), u=cross(r,f);
  vec3 p=uC[i]+r*aOff.x+u*aOff.y+f*aOff.z;
  vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
  float d=max(-mv.z,1.), k=aKind, ph=uPh[i], t=uT;
  // sector visibility, as the real lamps: red front-left 110 deg, green front-right, white tail aft 140 deg; from well above or below all show
  vec3 toC=normalize(-mv.xyz), fV=normalize(mat3(modelViewMatrix)*f), rV=normalize(mat3(modelViewMatrix)*r), uV=normalize(mat3(modelViewMatrix)*u);
  float fd=dot(toC,fV), rd=dot(toC,rV), top=smoothstep(.35,.85,abs(dot(toC,uV)));
  vec3 c; float I, R;
  if(k<.5){ c=vec3(1.,.07,.035); I=20.; R=5.; I*=mix(smoothstep(.1,-.15,rd)*smoothstep(-.55,-.25,fd),1.,top); }
  else if(k<1.5){ c=vec3(.12,1.,.42); I=20.; R=5.; I*=mix(smoothstep(-.1,.15,rd)*smoothstep(-.55,-.25,fd),1.,top); }
  else if(k<2.5){ c=vec3(1.,.94,.84); I=12.; R=4.; I*=mix(smoothstep(-.2,-.45,fd),1.,top); }
  else if(k<3.5){ // anti-collision strobes: two ~50 ms flashes 140 ms apart, once per ~1.1 s cycle, each aircraft on its own phase
    float P=1.05+.25*fract(ph*7.3), s=fract(t/P+ph)*P;
    float fl=ss2(s,0.,.012)*(1.-ss2(s,.04,.06))+ss2(s,.14,.152)*(1.-ss2(s,.18,.2));
    c=vec3(.88,.94,1.); I=160.*fl; R=8.;
  } else if(k<4.5){ // rotating beacon: a soft pulse a little under 1 Hz, belly a quarter turn behind the top
    float b=.5+.5*cos(6.2831853*(t*(.9+.15*fract(ph*3.1))+ph+step(aOff.y,0.)*.25)); b=b*b*b*b*b*b;
    c=vec3(1.,.09,.03); I=40.*b; R=6.;
  } else { c=vec3(1.,.93,.8); I=80.*(.12+.88*smoothstep(.1,.85,fd)); R=9.; } // landing lights: forward beams, a glow off-axis
  float sz=R*uProj/d;                                  // glow diameter in px at this range
  gl_PointSize=clamp(sz,uMin,uMax); vK=smoothstep(1.5,5.,sz/uMin);   // vK: 0 = a point at the minimum size, 1 = resolved (core + halo)
  I*=uA[i]*sqrt(min(1.,sz/uMin));                      // once it is held at the minimum size, dim with range instead (it reads as a point)
  vCol=c*I;
  if(I<1e-3) gl_Position=vec4(2.,2.,2.,1.);           // off: clipped before rasterising
}`,pc=`float ss2(float x,float a,float b){ return clamp((x-a)/max(b-a,1e-4),0.,1.); }
`,gc=`
varying vec3 vCol; varying float vK;
void main(){
  vec2 q=gl_PointCoord*2.-1.; float d2=dot(q,q); if(d2>1.) discard;
  float g=mix(exp(-d2*2.5)*(1.-d2),exp(-d2*40.)+.12*exp(-d2*6.)*(1.-d2),vK); // a soft dot when it is a point; hot core + halo up close
  gl_FragColor=vec4(vCol*g,1.);
}`;function ti({THREE:e,parent:t,high:r=!0}){let s=r?$s:$s.filter(E=>!E.hi),a=s.length,c=[],C=[],x=[];s.forEach((E,be)=>{for(let[T,Me,R,le]of E.land?ei.concat(mc):ei)c.push(be),C.push(le),x.push(T*E.span,Me*E.span,R*E.span)});let L=new e.BufferGeometry;L.setAttribute("position",new e.BufferAttribute(new Float32Array(c.length*3),3)),L.setAttribute("aId",new e.BufferAttribute(new Float32Array(c),1)),L.setAttribute("aKind",new e.BufferAttribute(new Float32Array(C),1)),L.setAttribute("aOff",new e.BufferAttribute(new Float32Array(x),3));let v=()=>new e.Vector3,N={uC:{value:Array.from({length:8},v)},uF:{value:Array.from({length:8},()=>new e.Vector3(0,0,-1))},uA:{value:new Array(8).fill(0)},uPh:{value:s.map((E,be)=>be*.618034%1).concat(new Array(8-a).fill(0))},uT:{value:0},uProj:{value:1e3},uMin:{value:2},uMax:{value:72}},O=new e.ShaderMaterial({uniforms:N,vertexShader:vc.replace("void main(){",pc+"void main(){"),fragmentShader:gc,transparent:!0,depthWrite:!1,depthTest:!0,blending:e.AdditiveBlending,fog:!1}),p=new e.Points(L,O);p.frustumCulled=!1,p.renderOrder=2,p.name="aircraft",t.add(p);let h=s.map((E,be)=>({spec:E,i:be,p0:v(),fwd:new e.Vector3(0,0,-1),lam0:hn(E.D),pos:v(),a:0})),f={pos:v(),look:v(),up:v(),fov:38},U=v(),j=v(),ve=v(),he=v(),Y=v(),D=(E,be)=>{let T=E*Math.PI/180;return dc(Math.sin(T),-Math.cos(T),be).normalize()};function ne(E,be){for(let T of h){let Me=T.spec;E(Me.D,f),U.copy(f.look).sub(f.pos).normalize(),j.crossVectors(U,f.up).normalize(),ve.crossVectors(j,U);let R=Math.tan(f.fov*Math.PI/360),le=R*be;if(he.copy(U).addScaledVector(j,Me.nx*le).addScaledVector(ve,Me.ny*R).normalize(),T.p0.copy(f.pos).addScaledVector(he,Me.r!=null?Me.r:(Me.alt-f.pos.y)/he.y),Me.hdg!=null)D(Me.hdg,T.fwd);else{let ke=Me.turn*Math.PI/180;Y.copy(ve).setY(0).normalize(),T.fwd.copy(j).setY(0).normalize().multiplyScalar(Math.cos(ke)).addScaledVector(Y,Math.sin(ke)).normalize()}}}function te(E,be,T){let Me=E.spec,R=((T/Me.T+N.uPh.value[E.i]*3.7)%1+1)%1;return E.pos.copy(E.p0).addScaledVector(E.fwd,Me.v*(be-E.lam0)+Me.drift*(2*R-1)),br(R,0,.07)*(1-br(R,.93,1))}let Q=0;function Ae({lam:E,t:be,sinE:T,proj:Me,pr:R=1}){if(Q=br(-T,-.035,.03)*(1-br(E,hn(6e4),hn(25e4))),p.visible=Q>.001,!p.visible){for(let le of h)le.a=0;return Q}return N.uT.value=be,N.uProj.value=Me,N.uMin.value=3*R,N.uMax.value=96*R,h.forEach((le,ke)=>{le.a=Q*te(le,E,be),N.uC.value[ke].copy(le.pos),N.uF.value[ke].copy(le.fwd),N.uA.value[ke]=le.a}),Q}function Ce(E,be,T,Me){let R=h[E],le=te(R,be,T);return Me.copy(R.pos),le}function Ve(){t.remove(p),L.dispose(),O.dispose()}return{points:p,layout:ne,update:Ae,at:Ce,fleet:h,dispose:Ve}}var co=.46,$t=.4,ka=.6;function oi({THREE:e}){let t=(ue,ye,We)=>new e.Vector3(ue,ye,We),r=Math.PI/180,s=t(0,1,0),a=11.25,c=-52,C=17.5,x=-22,L=11.8,v=18,N=11.65,O=-.7,p=.018,h=54,f=-.745,U=-.725,j=-.66,ve=-.45,he=-.9,Y=-.16,D=25,ne=.65,te=-35*r,Q=.19,Ae=.002,Ce=t(-.6543,.2642,-.7086),Ve=t(.5744,-.4358,-.6929),E=2,be=t(-1,.22,-.55).normalize(),T=t(0,0,0),Me=t(0,1,0).addScaledVector(be,-be.y).normalize(),R=T.clone().addScaledVector(be,-23).addScaledVector(Me,10.4),le=R.clone().addScaledVector(be,60).addScaledVector(Me,-9),ke=t(.0106681,.002613,.0218856),Qe=ke.clone().normalize(),pe=ke.length(),Ue=t(25.216,6.526,17.498),De=Ue.clone().negate().normalize(),Oe=De.clone().cross(s).normalize(),_e=Oe.clone().cross(De),Ke=(ue,ye)=>t().addScaledVector(De,ye*Math.sin(ue*r)).addScaledVector(_e,ye*Math.cos(ue*r)),de=(ue,ye=t())=>ye.set(0,0,0).addScaledVector(De,Math.cos(ue*r)).addScaledVector(_e,Math.sin(ue*r)),q=ue=>Math.atan2(ue.dot(_e),ue.dot(De))/r,S=4,k=480,P=de(S).multiplyScalar(k),X=(ue,ye,We)=>t(ue,ye,We).add(P),J=t(70,20,100),W=t(J.x,0,J.z).normalize(),I=J.clone().cross(s).normalize(),G=(ue,ye)=>W.clone().multiplyScalar(ue*Math.cos(ye*r)).addScaledVector(s,ue*Math.sin(ye*r)).add(P),w=X(70,20,100),g=G(49.5,10.6),_=G(41.67,11.8),V=_.clone().sub(P),$=V.length();V.normalize();let ee=D*r,ge=Math.sin(ee),Se=s.clone().addScaledVector(V,-V.y).normalize(),xe=t(),ze=t(),me=t();{let ue=Xe=>(xe.copy(V).multiplyScalar(Xe).addScaledVector(Se,Math.sqrt(1-Xe*Xe)),me.copy(V).multiplyScalar($).addScaledVector(xe,-(6+ne)),me.dot(xe)/me.length()-ge),ye=-.95,We=.95;for(let Xe=0;Xe<60;Xe++){let $e=(ye+We)/2;ue($e)<0?ye=$e:We=$e}ue((ye+We)/2),me.normalize().negate(),ze.copy(P).addScaledVector(xe,6+ne)}let tt=_.distanceTo(ze),ut=_.clone().addScaledVector(me,.55*tt),ot=new e.Quaternion().setFromAxisAngle(J.clone().normalize(),te),bt=(ue,ye)=>ye.setFromAxisAngle(s,Q+ue*Ae).premultiply(ot),Ot=Ke(0,a),Dt=Ke(v,N),Nt=P.clone().sub(Dt).normalize(),Ut=P.clone().addScaledVector(P.clone().negate().normalize().lerp(J.clone().normalize(),.62).normalize(),270),Pt=(ue,ye)=>ue.addScaledVector(ye,-ue.dot(ye)).normalize(),se=t(-.13013639750678707,.2577593941984025,.9574051455608686),ce=Ke(c,C),at=Ue.clone().addScaledVector(Pt(se.clone(),Oe).add(ce.clone().sub(Ue).normalize()).normalize(),1.5),rt=[[-1,R,Qe],[-.9,Ue,se],[null,at,null],[null,ce,null],[null,Ke(x,L),null],[null,Ot,De.clone()],[null,Dt,Nt],[null,Dt.clone().addScaledVector(Nt,70),Nt],[null,Ut,null],[0,w,null],[.16,g,null],[.34,_,me],[$t,ut,me],[co,ze,me]],nt=rt.length,He=rt.map(ue=>ue[1]),u=[];for(let ue=0;ue<nt;ue++){if(rt[ue][2]){u.push(rt[ue][2].clone());continue}let ye=ue>0?He[ue].clone().sub(He[ue-1]).normalize():t(),We=ue<nt-1?He[ue+1].clone().sub(He[ue]).normalize():t();u.push(ye.add(We).normalize())}Pt(u[2],Oe),Pt(u[9],I);let A=He.slice(0,-1).map((ue,ye)=>ue.distanceTo(He[ye+1])),M=new e.Curve;M.getPoint=(ue,ye=new e.Vector3)=>{let We=Math.min(Math.max(ue,0),1)*(nt-1),Xe=Math.min(nt-2,Math.floor(We)),$e=We-Xe,Mt=$e*$e,vt=Mt*$e,Kt=A[Xe];return ye.copy(He[Xe]).multiplyScalar(2*vt-3*Mt+1).addScaledVector(u[Xe],(vt-2*Mt+$e)*Kt).addScaledVector(He[Xe+1],3*Mt-2*vt).addScaledVector(u[Xe+1],(vt-Mt)*Kt)},M.arcLengthDivisions=(nt-1)*800;let b=M.getLengths(),d=ue=>{let ye=ue*(b.length-1),We=Math.floor(ye);return We>=b.length-1?b[b.length-1]:b[We]+(b[We+1]-b[We])*(ye-We)},F=He.map((ue,ye)=>d(ye/(nt-1))),m=[[-1,0,pe,-3e-5],[-.9,1,.0022,0],[O,5,p,0],[0,9,.075,-4e-5],[.16,10,.012,-1e-5],[.34,11,.006,0],[$t,12,.11,-1e-4],[co,13,.04,-1e-4]],K=[[2.181,-1],[2.781,-.9],[3.481,-.64],[4.25,-.15],[4.75,0],[8.5,.26],[10.5,.62],[13.5,.9],[15,1.12]],oe=sr(K),Z=m.length,H=new Float64Array(Z),we=new Float64Array(Z),st=new Float64Array(Z),Ie=new Float64Array(Z),Ge=null,Pe=0,je=1,ae=ue=>{let ye=Pe,We=je;for(let Xe=0;Xe<40;Xe++){let $e=(ye+We)/2;Ge($e)<ue?ye=$e:We=$e}return(ye+We)/2},Be=(ue,ye,We)=>(ue(ye+We)-ue(ye-We))/(2*We);function qe({S:ue,yE:ye,y1:We,vh:Xe=900}){Ge=ue,Pe=ye,je=We;let $e=K[0][0],Mt=K[K.length-1][0];for(let vt=0;vt<Z;vt++){let Kt=m[vt][0];H[vt]=Kt<=-1?ye:ae(Kt);let eo=1;if(Kt>-1){let _t=$e,ht=Mt;for(let zt=0;zt<50;zt++){let fo=(_t+ht)/2;oe(fo)<Kt?_t=fo:ht=fo}eo=Be(ue,H[vt],.5)*Xe/Math.max(1e-9,Be(oe,(_t+ht)/2,1e-4))}st[vt]=m[vt][2]*eo,Ie[vt]=m[vt][3]*eo*eo}for(let vt=0;vt<Z-1;vt++){let Kt=H[vt+1]-H[vt],eo=st[vt],_t=st[vt+1],ht=Ie[vt]*Kt,zt=Ie[vt+1]*Kt;we[vt]=(F[m[vt+1][1]]-F[m[vt][1]])/Kt-((eo+_t)/2+(ht-zt)/12)}}function Ct(ue){if(ue<=H[0])return 0;if(ue>=H[Z-1])return F[m[Z-1][1]];let ye=0;for(;ue>H[ye+1];)ye++;let We=H[ye+1]-H[ye],Xe=(ue-H[ye])/We,$e=Xe*Xe,Mt=$e*Xe,vt=Mt*Xe,Kt=st[ye],eo=st[ye+1],_t=Ie[ye]*We,ht=Ie[ye+1]*We,zt=Kt*(Xe-Mt+vt/2)+_t*($e/2-2*Mt/3+vt/4)+eo*(Mt-vt/2)+ht*(vt/4-Mt/3)+we[ye]*Mt*(10-15*Xe+6*$e);return F[m[ye][1]]+We*zt}let gt=[0,1,2].map(ue=>nn([-1,-.9],[le.getComponent(ue),T.getComponent(ue)],[0,0])),Xt=ue=>Jt(Ft((ue+.9)/(f+.9))),Mo=ue=>Jt(Ft((ue+.9)/(j+.9))),So=ue=>Jt(Ft((ue-U)/(ve-U))),B=.34,ie=$t-.005,fe=nn([-1,-.9,O,-.5,-.25,0,.16,.34,$t,co],[38,48,h,38,31,30,30,32,42,52],[0,0,null,null,null,null,null,null,null,null]),Te=31.26,Le=Ce,ft=Ve,Bt=E,Rt=(ue,ye)=>{let We=ue+1,Xe=We<.08?We*We/.16:We-.04,$e=Bt*(Xe-.06);return ye.copy(Le).multiplyScalar(Te*Math.cos($e)).addScaledVector(ft,Te*Math.sin($e)).add(T)},Gt=ue=>1+15*(1-Jt(Ft((ue-he)/(Y-he)))),wt=ue=>Jt(Ft((ue+.9)/.04))*(1-Jt(Ft((ue-j)/.06))),Tt=ue=>Jt(Ft((ue+.06)/.06));function Ze(ue,ye,We){let Xe=ye.length()-10;We.multiplyScalar(Ft((Xe-1)/6));let $e=wt(ue),Mt=Tt(ue);return $e>0&&We.addScaledVector(Oe,-$e*We.dot(Oe)),Mt>0&&We.addScaledVector(I,-Mt*We.dot(I)),We}let Ye=t(),Vt=t();function uo(ue,ye,We,Xe){let $e=Math.min(Math.max(ue,-1),co),Mt=$e<=-1?H[0]:$e>=co?H[Z-1]:ae($e),vt=Ct(Mt);if(M.getPoint(M.getUtoTmapping(0,Math.max(0,Math.min(b[b.length-1],vt))),ye),$e<=-.9)We.set(gt[0]($e),gt[1]($e),gt[2]($e));else if($e>=ve)We.copy(P);else{let eo=Xt($e),_t=ye.length(),ht=Math.log(_t+(Math.sqrt(Math.max(0,_t*_t-100))-_t)*eo),zt=So($e),fo=Math.exp(ht+(Math.log(P.distanceTo(ye))-ht)*zt);$e>=j?We.copy(P).sub(ye).normalize().multiplyScalar(fo).add(ye):We.copy(ye).add(de(Mo($e)*q(Vt.copy(P).sub(ye)),Vt).multiplyScalar(fo))}let Kt=Jt(Ft(($e-B)/(ie-B)));return Kt>0&&We.lerp(Ye.copy(ye).addScaledVector(me,40),Kt),Xe&&Xe.set(0,1,0),fe($e)}return{toSun:be,EARTH:T,MARS:P,C0:R,L0:le,P1:Ue,H2:_,EN1:xe,ENP:ze,LCA:me,PN:Oe,QN:I,CA:co,E0:$t,E1:ka,MOON_R:Te,layout:qe,spaceCam:uo,moonAt:Rt,marsFar:Gt,marsQ:bt,drift:Ze}}var xc=.45,Ko=(e,t,r)=>Jt(Ft((e-t)/(r-t)));function dn(e,t,r){if(!(r<1))return t;let s=1-(1-xc)*Ko(e,-.86,-.74),a=Math.min(2.2,(1.12/r)**s),c=Ko(e,-1,-.9);return 2*Math.atan(Math.tan(t*Math.PI/360)*(1+c*(a-1)))*180/Math.PI}function mn(e,t){let r=1-Ko(t,.6,.8);if(r<=0)return 0;let s=Ko(e,-1,-.93)*(1-Ko(e,-.84,-.74)),a=Ko(e,.5,.6)*(1-Ko(e,.88,.98));return r*(.2*s+.14*a)}function ai({high:e=!0,rockets:t=!0}={}){let r=(()=>{let f=7;return()=>(f=f*16807%2147483647)/2147483647})(),s=[62,132,204],a=8,c={land:[[55,-150],[15,-168]],build:[-25,-100]},C=[{x:0,z:0,r:20,bt:.02,kind:"hub"}],x=[];for(let f=0;f<4;f++){let U=Math.PI/8+f*Math.PI/2;C.push({x:Math.cos(U)*96,z:Math.sin(U)*96,r:15,bt:.26+f*.08,kind:"outer"}),x.push({a:U,r0:19,len:62,y:2.6,radius:2.4,bt:.12+f*.07})}let L=(f,U)=>Math.abs(((f-U)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI),v=[],N=[];for(let f=34;f<238;f+=14){let U=f*.11;for(;U<f*.11+Math.PI*2-.05;){let j=Math.min(6.6,2.6+r()*3.2+5*Math.exp(-f/70)),ve=Math.cos(U)*f,he=Math.sin(U)*f,Y=[...Array(a)].some((te,Q)=>L(U,Q*Math.PI/4)*f<j+4),D=f<86&&x.some(te=>L(U,te.a)*f<j+3.5);if(!(Y||D||s.some(te=>Math.abs(f-te)<j+3.5)||C.some(te=>Math.hypot(ve-te.x,he-te.z)<te.r+j+3))&&r()>.1){let te=.06+f/238*.58+r()*.08;f>175&&r()<.28?N.push({x:ve,z:he,w:8+r()*4,d:5,h:2.5+r()*2.5,rot:U,bt:te}):v.push({x:ve,z:he,r:j,ys:.72+r()*.35,rot:r()*6.28,bt:te,seed:r()*50})}U+=(2*j+2.6)/f}}let O=[...v].sort((f,U)=>f.bt-U.bt);e||O.forEach((f,U)=>f.skip=U%2===1),t&&O.forEach(f=>{(c.land.some(([U,j])=>Math.hypot(f.x-U,f.z-j)<f.r+16)||Math.hypot(f.x-c.build[0],f.z-c.build[1])<f.r+30)&&(f.skip=!0)});let p=(f,U)=>{let j=Math.sin(f*.1271+U*.3117+1.7)*43758.5453;return j-Math.floor(j)};v.forEach(f=>{let U=p(f.x,f.z);f.type=U<.26?0:U<.56?1:U<.8?2:3,f.h=f.r*f.ys});let h=[];for(let f=262;f<345;f+=4.2)for(let U=.25;U<1.35;U+=3.2/f)h.push({x:Math.cos(U)*f,z:Math.sin(U)*f,bt:.22+(f-262)/83*.22+(U-.25)*.12});return{units:"m, colony space (+y up); bt = build start in city progress 0..1",rings:s.map(f=>({r:f,bt:.02+f/236*.55})),avenues:[...Array(a)].map((f,U)=>({a:U*Math.PI/4,r0:20,r1:250,bt:0})),domes:C,tubes:x,habs:v.filter(f=>!f.skip),fabs:N,solar:{r0:262,r1:345,a0:.25,a1:1.35,panel:[3,2.2],tilt:.5,cells:h},oldPad:{x:Math.cos(-.55)*300,z:Math.sin(-.55)*300,r:26},ships:c.land.map(([f,U])=>({x:f,z:U})),buildPad:{x:c.build[0],z:c.build[1],r:16.5,tower:{x:c.build[0]-12,z:c.build[1]+10}}}}var ko=`
float habInstHash(){
#ifdef USE_INSTANCING
  vec2 t = instanceMatrix[3].xz;
#else
  vec2 t = modelMatrix[3].xz;
#endif
  return fract(sin(dot(t, vec2(0.1271, 0.3117)) + 1.7) * 43758.5453);
}
// four dome types: frac = share of panels that are glass, w = weights for the (crown, band, random) panel scores
void habType(float h, out float frac, out vec3 w){
  if (h < 0.26)      { frac = 0.80; w = vec3(0.50, 0.00, 0.50); } // mostly glass
  else if (h < 0.56) { frac = 0.15; w = vec3(0.85, 0.00, 0.15); } // opaque, skylight crown
  else if (h < 0.80) { frac = 0.22; w = vec3(0.10, 0.75, 0.15); } // opaque, eye-level window band
  else               { frac = 0.44; w = vec3(0.20, 0.20, 0.60); } // mixed
}
float habHasVest(float h){ return step(0.42, fract(h * 7.31)); }
float habHasAnt(float h){ return step(0.62, fract(h * 3.77)); }
`,ri=`
float habLit(float h, float j){ float t0 = 0.03 + 0.6 * fract(h * 13.7 + j); return smoothstep(t0, t0 + 0.04, night) * (0.55 + 0.45 * night); }
`,Fa=ri,Yo=`#include <lights_fragment_maps>
  iblIrradiance *= 1. - 0.9 * night; radiance *= 1. - 0.9 * night;`;function ni({THREE:e,renderer:t,sunDir:r,night:s=0}){let a=(r?r.clone():new e.Vector3(-.95,.24,-.21)).normalize(),c=new e.Scene,C=new e.SphereGeometry(10,64,32),x=new e.ShaderMaterial({side:e.BackSide,depthWrite:!1,uniforms:{sunDir:{value:a},night:{value:s}},vertexShader:"varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform vec3 sunDir; uniform float night; varying vec3 vD;
    void main(){
      vec3 d = normalize(vD); float e = d.y, eu = clamp(e, 0., 1.), sd = max(dot(d, sunDir), 0.);
      float az = max(dot(normalize(d.xz + 1e-5), normalize(sunDir.xz + 1e-5)), 0.);
      vec3 sky = mix(vec3(0.92, 0.58, 0.33), vec3(0.30, 0.17, 0.10), pow(eu, 0.55));
      sky += vec3(1.0, 0.62, 0.34) * exp(-eu * 13.) * (0.30 + 0.70 * az * az);     // dusty horizon, brightest under the sun
      sky += vec3(1.0, 0.72, 0.46) * pow(sd, 6.) * 0.55;                            // forward scatter
      sky += vec3(0.32, 0.55, 1.0) * pow(sd, 48.) * 1.8;                            // blue halo
      sky += vec3(1.0, 0.95, 0.88) * smoothstep(0.99955, 0.99985, sd) * 90.;       // sun disc
      vec3 gnd = mix(vec3(0.46, 0.24, 0.13), vec3(0.13, 0.065, 0.035), smoothstep(0., 0.3, -e));
      gnd += vec3(1., 0.62, 0.35) * exp(min(e, 0.) * 22.) * 0.25 * (0.4 + 0.6 * az);
      vec3 c = mix(gnd, sky, smoothstep(-0.01, 0.01, e));
      vec3 nsky = mix(vec3(0.06, 0.045, 0.05), vec3(0.008, 0.009, 0.016), pow(eu, 0.45)) + vec3(0.2, 0.35, 0.7) * pow(sd, 10.) * 0.12;
      c = mix(c, mix(vec3(0.01, 0.007, 0.005), nsky, smoothstep(-0.01, 0.01, e)), night);
      gl_FragColor = vec4(c, 1.);
    }`});c.add(new e.Mesh(C,x));let L=new e.PMREMGenerator(t),v=L.fromScene(c,0,.1,100);return L.dispose(),C.dispose(),x.dispose(),v.texture.userData.renderTarget=v,v.texture}function si({THREE:e,renderer:t,envMap:r=null,frameDetail:s="high"}={}){let a=e.Vector3,c={value:0},C={},x=[];function L(u){let A=[],M=[],b={};for(let Z in u)b[Z]=[];let d=new a,F=new a,m=new a,K=(Z,H,we,st)=>{A.push(Z.x,Z.y,Z.z),M.push(H.x,H.y,H.z);for(let Ie in u){let Ge=u[Ie],Pe=we[Ie];if(typeof Pe=="function"&&(Pe=Pe(Z,H)),Pe===void 0&&(Pe=Ge===1?0:[0,0,0]),Ge===1)b[Ie].push(Array.isArray(Pe)?Pe[st]:Pe);else{let je=Array.isArray(Pe[0])?Pe[st]:Pe;for(let ae=0;ae<Ge;ae++)b[Ie].push(je[ae]||0)}}},oe={tri(Z,H,we,st={},Ie=null,Ge=null){d.subVectors(H,Z),F.subVectors(we,Z),m.crossVectors(d,F).normalize();let Pe=[0,1,2];Ie&&m.dot(Ie)<0&&(Pe=[0,2,1],m.negate());let je=[Z,H,we];for(let ae of Pe)K(je[ae],Ge?Ge[ae]:m,st,ae)},quad(Z,H,we,st,Ie={},Ge=null){oe.tri(Z,H,we,Ie,Ge),oe.tri(Z,we,st,Ie,Ge)},box(Z,H,we,st,Ie,Ge,Pe={},je=!0){let ae=new e.BoxGeometry(st,Ie,Ge);ae.translate(Z,H,we),oe.geo(ae,Pe,je?Be=>Be.y<-.5:null),ae.dispose()},geo(Z,H={},we=null,st=!1){let Ie=Z.index?Z.toNonIndexed():Z,Ge=Ie.attributes.position,Pe=Ie.attributes.normal,je=new a,ae=new a,Be=new a,qe=new a,Ct=new a,gt=new a;for(let Xt=0;Xt<Ge.count;Xt+=3)je.fromBufferAttribute(Ge,Xt),ae.fromBufferAttribute(Ge,Xt+1),Be.fromBufferAttribute(Ge,Xt+2),qe.fromBufferAttribute(Pe,Xt),Ct.fromBufferAttribute(Pe,Xt+1),gt.fromBufferAttribute(Pe,Xt+2),!(we&&we(qe.clone().add(Ct).add(gt).normalize()))&&(st?(d.subVectors(ae,je),F.subVectors(Be,je),m.crossVectors(d,F).normalize(),K(je,m,H,0),K(ae,m,H,1),K(Be,m,H,2)):(K(je,qe,H,0),K(ae,Ct,H,1),K(Be,gt,H,2)));Ie!==Z&&Ie.dispose()},build(){let Z=new e.BufferGeometry;Z.setAttribute("position",new e.Float32BufferAttribute(A,3)),Z.setAttribute("normal",new e.Float32BufferAttribute(M,3));for(let H in u)Z.setAttribute(H,new e.Float32BufferAttribute(b[H],u[H]));return Z.computeBoundingSphere(),Z.computeBoundingBox(),Z}};return oe}let v=u=>(u.index?u.index.count:u.attributes.position.count)/3,N=(u=>()=>(u=u*16807%2147483647)/2147483647)(11);function O(u){let A=new e.IcosahedronGeometry(1,u-1),M=(1+Math.sqrt(5))/2;A.applyQuaternion(new e.Quaternion().setFromUnitVectors(new a(-1,M,0).normalize(),new a(0,1,0)));let b=A.attributes.position,d=[],F=new Map,m=[],K=new Map,oe=Z=>{let H=`${Math.round(Z.x*1e4)},${Math.round(Z.y*1e4)},${Math.round(Z.z*1e4)}`,we=F.get(H);return we===void 0&&(we=m.length,m.push(Z.clone()),F.set(H,we)),we};for(let Z=0;Z<b.count;Z+=3){let H=[0,1,2].map(Ie=>{let Ge=new a().fromBufferAttribute(b,Z+Ie);return Math.abs(Ge.y)<1e-4&&(Ge.y=0),Ge}),we=H[0].clone().add(H[1]).add(H[2]).divideScalar(3);if(we.y<=1e-4)continue;new a().subVectors(H[1],H[0]).cross(new a().subVectors(H[2],H[0])).dot(we)<0&&H.reverse();let st=H.map(oe);d.push({v:H,c:we});for(let Ie=0;Ie<3;Ie++){let Ge=st[Ie],Pe=st[(Ie+1)%3],je=Ge<Pe?Ge+"_"+Pe:Pe+"_"+Ge;K.has(je)||K.set(je,[Ge,Pe])}}return A.dispose(),{faces:d,verts:m,edges:[...K.values()]}}function p(u,A,M,b,d,F,m,K,oe=!1){let Z=A.clone().multiplyScalar(b),H=M.clone().multiplyScalar(b),we=H.clone().sub(Z).normalize(),st=Z.clone().add(H).normalize(),Ie=new a().crossVectors(we,st).normalize(),Ge=new a().crossVectors(Ie,we).normalize(),Pe=oe?[Ge.clone().multiplyScalar(-m).addScaledVector(Ie,d),Ge.clone().multiplyScalar(F),Ge.clone().multiplyScalar(-m).addScaledVector(Ie,-d)]:[Ge.clone().multiplyScalar(-m).addScaledVector(Ie,d),Ge.clone().multiplyScalar(F).addScaledVector(Ie,d*.5),Ge.clone().multiplyScalar(F).addScaledVector(Ie,-d*.5),Ge.clone().multiplyScalar(-m).addScaledVector(Ie,-d)];for(let je=0;je<Pe.length-1;je++)u.quad(Z.clone().add(Pe[je]),H.clone().add(Pe[je]),H.clone().add(Pe[je+1]),Z.clone().add(Pe[je+1]),K,Pe[je].clone().add(Pe[je+1]))}function h(u,A,M,b,d,F,m=4){let K=A.clone().normalize(),oe=K.clone().multiplyScalar(M-.004),Z=new a(0,1,0);Math.abs(K.y)>.9&&Z.set(1,0,0),Z.cross(K).normalize();let H=K.clone().cross(Z),we=K.clone().multiplyScalar(M+d),st=N()*6.28,Ie=[...Array(m)].map((Ge,Pe)=>{let je=st+Pe/m*Math.PI*2;return oe.clone().addScaledVector(Z,Math.cos(je)*b).addScaledVector(H,Math.sin(je)*b)});for(let Ge=0;Ge<m;Ge++)u.tri(Ie[Ge],Ie[(Ge+1)%m],we,F,K)}let f=(u,A)=>u.clone().add(new a(N()-.5,N()-.5,N()-.5).multiplyScalar(A)).normalize(),U=[[1,0,0],[0,1,0],[0,0,1]];function j(u,A,M){return u.onBeforeCompile=b=>{b.uniforms.night=c,M(b),b.fragmentShader=b.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        { vec3 dnx = dFdx(normal), dny = dFdy(normal); float k = min(.18, 2. * max(dot(dnx, dnx), dot(dny, dny))); roughnessFactor = sqrt(roughnessFactor * roughnessFactor + k); }`)},u.customProgramCacheKey=()=>"hab-"+A,x.push(u),u}function ve(u,A,M){let b=new e.MeshDepthMaterial({depthPacking:e.RGBADepthPacking});return b.onBeforeCompile=d=>{d.vertexShader=A+ko+d.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
`+M)},b.customProgramCacheKey=()=>"habdepth-"+u,b}let he=O(4),Y=.995,D=.9,ne=.985,te=u=>[1-u.y,Math.min(1,Math.abs(u.y-.36)*2.6),N()],Q=L({sel:3,bary:3,kind:1}),Ae=L({sel:3,bary:3,kind:1}),Ce=L({sel:3,bary:3,kind:1}),Ve=L({sel:3,bary:3,kind:1}),E=u=>u.clone().normalize(),be=(u,A)=>u.clone().addScaledVector(A,1).normalize(),T=[[.5,.5,0],[0,.5,.5],[.5,0,.5]];he.faces.forEach(u=>{let A=u.v.map(m=>u.c.clone().lerp(m,D).multiplyScalar(Y)),M=te(u.c),b=f(u.c.clone().normalize(),.03).sub(u.c.clone().normalize());Q.tri(A[0],A[1],A[2],{sel:M,bary:U,kind:0},u.c,A.map(E)),Ae.tri(A[0],A[1],A[2],{sel:M,bary:U,kind:0},u.c,A.map(m=>be(E(m),b)));let d=[[0,1],[1,2],[0,2]].map(([m,K])=>A[m].clone().add(A[K]).normalize().multiplyScalar(Y*.997)),F=[[A[0],d[0],d[2],[U[0],T[0],T[2]]],[d[0],A[1],d[1],[T[0],U[1],T[1]]],[d[2],d[1],A[2],[T[2],T[1],U[2]]],[d[0],d[1],d[2],[T[0],T[1],T[2]]]];for(let[m,K,oe,Z]of F)Ce.tri(m,K,oe,{sel:M,bary:Z,kind:0},u.c,[m,K,oe].map(E)),Ve.tri(m,K,oe,{sel:M,bary:Z,kind:0},u.c,[m,K,oe].map(H=>be(E(H),b)))});for(let u of[Ce,Q]){let A=[[.2,0]];for(let m=0;m<=6;m++){let K=m/6*Math.PI;A.push([.2*Math.cos(K),.2+.2*Math.sin(K)])}A.push([-.2,0]);let M=.7,b=1.2,d=(m,[K,oe])=>new a(m,oe,K);for(let m=0;m<A.length-1;m++){let K=[(A[m][0]+A[m+1][0])/2,(A[m][1]+A[m+1][1])/2-.15];u.quad(d(M,A[m]),d(b,A[m]),d(b,A[m+1]),d(M,A[m+1]),{kind:1,bary:[.3,.3,.3]},new a(0,K[1],K[0]))}let F=new a(b,.17,0);for(let m=0;m<A.length;m++)u.tri(F,d(b,A[m]),d(b,A[(m+1)%A.length]),{kind:1,bary:[.3,.3,.3]},new a(1,0,0));u.quad(new a(b+.006,.02,.11),new a(b+.006,.02,-.11),new a(b+.006,.31,-.11),new a(b+.006,.31,.11),{kind:2,bary:[.3,.3,.3]},new a(1,0,0)),u.quad(new a(b+.01,.2,.05),new a(b+.01,.2,-.05),new a(b+.01,.27,-.05),new a(b+.01,.27,.05),{kind:3,bary:[.3,.3,.3]},new a(1,0,0)),u.quad(new a(.98,.18,.203),new a(1.06,.18,.203),new a(1.06,.26,.203),new a(.98,.26,.203),{kind:3,bary:[.3,.3,.3]},new a(0,0,1))}let Me=Q.build(),R=Ae.build(),le=Ce.build(),ke=Ve.build(),Qe=L({kind:1}),pe=L({kind:1}),Ue=s==="low";he.edges.forEach(([u,A])=>p(Qe,he.verts[u],he.verts[A],ne,.017,.019,.014,{kind:0},Ue)),he.verts.forEach(u=>h(Qe,u,ne,.03,.03,{kind:1},Ue?3:4));for(let u of[pe,Qe]){let A=new e.CylinderGeometry(.075,.085,.05,8,1,!1);A.translate(0,ne+.02,0),u.geo(A,{kind:4},F=>F.y<-.5,!0),A.dispose();let M=.3,b=Math.sqrt(1-M*M)*ne;u.box(M,b+.17,.05,.016,.36,.016,{kind:2});let d=new e.ConeGeometry(.09,.04,9,1,!0);d.rotateX(Math.PI),d.rotateZ(-.9),d.translate(M+.03,b+.3,.05),u.geo(d,{kind:2},null,!0),d.dispose(),u.box(M,b+.36,.05,.03,.03,.03,{kind:3}),u.box(1.2/1.015+.012,.345/1.015,0,.03,.025,.06,{kind:5})}let De=Qe.build(),Oe=pe.build(),_e=`#ifdef HAB_FAR
      { float re = min(min(vBary.x, vBary.y), vBary.z), fw = max(fwidth(re), 1e-4), w0 = 0.046;
        float rib = mix(1. - smoothstep(w0 - .5 * fw, w0 + .5 * fw, re), min(1., 5.4 * w0), smoothstep(.6 * w0, 2.5 * w0, fw));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55, .5, .44), rib * .85); habRib = rib; }
      #endif`,Ke=u=>j(new e.MeshStandardMaterial({color:16777215,roughness:.55,metalness:.08,envMap:r,envMapIntensity:.45}),u?"shell-far":"shell",A=>{A.vertexShader=`attribute vec3 sel; attribute vec3 bary; attribute float kind; varying vec3 vSel; varying vec3 vBary; varying float vKind; varying float vIh; varying float vY; varying float vFrac;
`+ko+A.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      float ih = habInstHash(), frac; vec3 hw; habType(ih, frac, hw);
      transformed *= kind < 0.5 ? step(frac, dot(hw, sel)) : habHasVest(ih);
      vSel = sel; vBary = bary; vKind = kind; vIh = ih; vY = position.y; vFrac = frac;`),A.fragmentShader=(u?`#define HAB_FAR
`:"")+`uniform float night; varying vec3 vSel; varying vec3 vBary; varying float vKind; varying float vIh; varying float vY; varying float vFrac; float habRib = 0.;
`+Fa+A.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      float pr = fract(vSel.z * 17.3 + vIh * 5.1), edge = min(min(vBary.x, vBary.y), vBary.z), seam = smoothstep(0.012, 0.075, edge);
      float solar = vKind < 0.5 ? step(0.9, vSel.z) * step(vFrac, 0.3) * step(0.22, vY) * step(vY, 0.86) : 0.;
      float win = step(2.5, vKind);
      if (vKind < 0.5) {
        diffuseColor.rgb *= vec3(0.93 + 0.12 * pr, 0.92 + 0.1 * pr, 0.9 + 0.08 * fract(pr * 7.));  // per-panel tint variance
        vec3 cell = abs(fract(vBary * 5.) - 0.5);
        vec3 sc = vec3(0.06, 0.09, 0.17) + 0.05 * (1. - smoothstep(0.42, 0.48, max(max(cell.x, cell.y), cell.z)));
        diffuseColor.rgb = mix(diffuseColor.rgb, sc, solar);
        diffuseColor.rgb *= mix(0.42, 1., seam);                                                         // panel gasket groove
      } else if (vKind < 1.5) { diffuseColor.rgb *= 0.97; }
      else if (vKind < 2.5) { diffuseColor.rgb *= vec3(0.36, 0.34, 0.33); }
      else { diffuseColor.rgb = vec3(0.03, 0.035, 0.04); }
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.93, 0.66, 0.48), (1. - smoothstep(0.0, 0.32, vY)) * 0.55 * (1. - solar)); // regolith dust creeping up from the base
      if (vKind < 0.5) {
      ${_e}
      }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor + 0.1 * (pr - 0.5), 0.22, max(solar, win));`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
      metalnessFactor = mix(metalnessFactor, 0.55, max(solar, win));`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1., 0.62, 0.3) * win * (0.15 + 2.6 * habLit(vIh, 0.));`).replace("#include <lights_fragment_maps>",Yo)}),de=Ke(!1),q=Ke(!0),S=u=>j(new e.MeshStandardMaterial({color:16777215,roughness:.05,metalness:.92,envMap:r,envMapIntensity:1.5}),u?"glass-far":"glass",A=>{A.vertexShader=`attribute vec3 sel; attribute vec3 bary; attribute float kind; varying vec3 vSel; varying vec3 vBary; varying float vIh; varying float vY;
`+ko+A.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      float ih = habInstHash(), frac; vec3 hw; habType(ih, frac, hw);
      transformed *= 1. - step(frac, dot(hw, sel));
      vSel = sel; vBary = bary; vIh = ih; vY = position.y;`),A.fragmentShader=(u?`#define HAB_FAR
`:"")+`uniform float night; varying vec3 vSel; varying vec3 vBary; varying float vIh; varying float vY; float habRib = 0.;
`+Fa+A.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      float pr = fract(vSel.z * 23.7 + vIh * 3.3), edge = min(min(vBary.x, vBary.y), vBary.z), mull = 1. - smoothstep(0.03, 0.07, edge);
      diffuseColor.rgb = mix(mix(vec3(0.30, 0.34, 0.39), vec3(0.42, 0.33, 0.24), step(0.62, pr)), vec3(0.2, 0.19, 0.18), mull);
      ${_e}
      mull = max(mull, habRib);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor + 0.05 * pr, 0.55, mull);
      roughnessFactor = max(roughnessFactor, 0.05 + 0.25 * smoothstep(40., 300., length(vViewPosition))); // distance floor: far facets stop sparkling`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
      metalnessFactor = mix(metalnessFactor, 0.4, mull);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      float on = 0.45 + 0.55 * step(0.3, fract(vIh * 11.3)), lit = 0.35 + 0.65 * step(0.38, fract(pr * 5.7 + vIh));
      totalEmissiveRadiance += vec3(1., 0.56, 0.24) * habLit(vIh, floor(pr * 4.) * 0.17) * on * lit * (1. - mull) * (0.7 + 0.9 * (1. - vY)) * 1.7;`).replace("#include <lights_fragment_maps>",Yo)}),k=S(!1),P=S(!0);k.userData.night=c;let X=j(new e.MeshStandardMaterial({color:12761517,roughness:.38,metalness:.55,envMap:r,envMapIntensity:.7}),"frame",u=>{u.vertexShader=`attribute float kind; varying float vKind; varying float vHs;
`+ko+u.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      float ih = habInstHash();
      transformed *= kind > 1.5 && kind < 3.5 ? habHasAnt(ih) : (kind > 4.5 ? habHasVest(ih) : 1.);
      vKind = kind;
      #ifdef USE_INSTANCING
        vHs = length(instanceMatrix[0].xyz);
      #else
        vHs = length(modelMatrix[0].xyz);
      #endif`),u.fragmentShader=`uniform float night; varying float vKind; varying float vHs;
`+u.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      float lamp = step(2.5, vKind) * (1. - step(3.5, vKind)) + step(4.5, vKind);
      diffuseColor.rgb *= vKind > 0.5 && vKind < 1.5 ? 0.62 : (vKind > 3.5 && vKind < 4.5 ? 0.5 : 1.);
      // struts/hubs narrower than a pixel: blend toward the shell's colour and finish so they stop shimmering
      float thin = (1. - clamp(0.034 * vHs / max(length(fwidth(vViewPosition)), 1e-5), 0., 1.)) * step(vKind, 1.5);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.58, 0.54), thin * 0.7);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor, 0.6, thin);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
      metalnessFactor = mix(metalnessFactor, 0.1, thin);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += (vKind < 4. ? vec3(1., 0.15, 0.08) : vec3(1., 0.8, 0.55)) * lamp * (0.4 + 4. * night);`).replace("#include <lights_fragment_maps>",Yo)}),J=ve("shell",`attribute float kind;
`,"transformed *= kind < 0.5 ? 1. : habHasVest(habInstHash());"),W=ve("frame",`attribute float kind;
`,"float ih0 = habInstHash(); transformed *= kind > 1.5 && kind < 3.5 ? habHasAnt(ih0) : (kind > 4.5 ? habHasVest(ih0) : 1.);"),I=u=>{let A=[[0,.5,0],[.9,.5,0],[1,.5,1],[1.035,.47,1],[1.08,.42,2],[1.16,.29,2],[1.24,.13,2],[1.31,.03,2],[1.37,0,3]],M=[],b=[],d=[],F=(Pe,je,ae)=>{let Be=Math.sin(Pe*12.9898+je*78.233+ae*37.719)*43758.5453;return Be-Math.floor(Be)};for(let Pe=0;Pe<A.length;Pe++)for(let je=0;je<=u;je++){let ae=je%u,Be=ae/u*Math.PI*2,[qe,Ct,gt]=A[Pe],Xt=gt===2?F(ae,Pe,1)-.5+.6*(Math.sin(Be*3+1.3)*.5):0,Mo=qe+Xt*.05,So=Math.max(0,Ct+(gt===2?(F(ae,Pe,2)-.5)*.07+Xt*.03:0));M.push(Math.cos(Be)*Mo,So,Math.sin(Be)*Mo);let B=F(ae,Pe,3),ie=gt===0?[.5+B*.03,.42+B*.03,.35+B*.02]:gt===1?[.36,.32,.28]:gt===2?[.4+B*.1,.18+B*.05,.085+B*.025]:[.38,.17,.08];b.push(...ie)}for(let Pe=0;Pe<A.length-1;Pe++)for(let je=0;je<u;je++){let ae=Pe*(u+1)+je,Be=ae+u+1;d.push(ae,ae+1,Be,ae+1,Be+1,Be)}let m=new e.BufferGeometry;m.setAttribute("position",new e.Float32BufferAttribute(M,3)),m.setAttribute("color",new e.Float32BufferAttribute(b,3)),m.setIndex(d),m.computeVertexNormals();let K=m.toNonIndexed(),oe=L({color:3,kind:1}),Z=K.attributes.color,H=K.attributes.position,we=K.attributes.normal,st=new a,Ie=new a,Ge=new a;for(let Pe=0;Pe<H.count;Pe+=3)st.fromBufferAttribute(H,Pe),Ie.fromBufferAttribute(H,Pe+1),Ge.fromBufferAttribute(H,Pe+2),!(st.distanceTo(Ie)<1e-6||Ie.distanceTo(Ge)<1e-6||st.distanceTo(Ge)<1e-6)&&oe.tri(st,Ie,Ge,{color:[0,1,2].map(je=>[Z.getX(Pe+je),Z.getY(Pe+je),Z.getZ(Pe+je)]),kind:0},null,[0,1,2].map(je=>new a().fromBufferAttribute(we,Pe+je)));m.dispose(),K.dispose();for(let Pe=0;Pe<6;Pe++){let je=Pe/6*Math.PI*2+.26;oe.box(Math.cos(je)*1,.565,Math.sin(je)*1,.03,.13,.03,{color:[.25,.24,.23],kind:1})}return oe.build()},G=I(30),w=I(14),g=j(new e.MeshStandardMaterial({color:16777215,vertexColors:!0,roughness:.95,metalness:0}),"pad",u=>{u.vertexShader=`attribute float kind; varying float vKind; varying float vPY;
`+u.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vKind = kind; vPY = position.y;`),u.fragmentShader=`uniform float night; varying float vKind; varying float vPY;
`+u.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1., 0.72, 0.42) * step(0.5, vKind) * step(0.6, vPY) * (0.3 + 5. * night);`)}),_=(()=>{let A=[],M=[],b=[],d=[[.95,.62],[1.3,.38],[1.75,0]];d.forEach(([m,K])=>{for(let oe=0;oe<=30;oe++){let Z=oe/30*Math.PI*2;A.push(Math.cos(Z)*m,.025,Math.sin(Z)*m),M.push(K)}});for(let m=0;m<d.length-1;m++)for(let K=0;K<30;K++){let oe=m*31+K,Z=oe+30+1;b.push(oe,oe+1,Z,oe+1,Z+1,Z)}let F=new e.BufferGeometry;return F.setAttribute("position",new e.Float32BufferAttribute(A,3)),F.setAttribute("alpha",new e.Float32BufferAttribute(M,1)),F.setIndex(b),F.computeBoundingSphere(),F})(),V=new e.ShaderMaterial({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{strength:{value:.75}},vertexShader:`attribute float alpha; varying float vA; void main(){ vA = alpha;
      #ifdef USE_INSTANCING
        vec4 p = modelMatrix * instanceMatrix * vec4(position, 1.);
      #else
        vec4 p = modelMatrix * vec4(position, 1.);
      #endif
      gl_Position = projectionMatrix * viewMatrix * p; }`,fragmentShader:"uniform float strength; varying float vA; void main(){ gl_FragColor = vec4(0.06, 0.025, 0.012, vA * vA * strength); }"}),$=(()=>{let u=L({kind:1,variant:1});u.box(0,.03,0,1.04,.06,1.06,{kind:6,variant:0});let A=.42,M=12,b=[...Array(M+1)].map((m,K)=>{let oe=K/M*Math.PI;return[.5*Math.cos(oe),A+.58*Math.sin(oe)]}),d=(m,K,oe)=>new a(m,oe,K);for(let m of[-1,1])u.quad(d(-.5,.5*m,.06),d(.5,.5*m,.06),d(.5,.5*m,A),d(-.5,.5*m,A),{kind:0,variant:1},new a(0,0,m));for(let m=0;m<M;m++){let[K,oe]=b[m],[Z,H]=b[m+1],we=new a(0,(oe+H)/2-A,(K+Z)/2);u.quad(d(-.5,K,oe),d(.5,K,oe),d(.5,Z,H),d(-.5,Z,H),{kind:0,variant:1},we)}for(let m of[-1,1]){u.quad(d(.5*m,-.5,.06),d(.5*m,.5,.06),d(.5*m,.5,A),d(.5*m,-.5,A),{kind:0,variant:1},new a(m,0,0));for(let K=0;K<M;K++)u.tri(d(.5*m,0,A),d(.5*m,b[K][0],b[K][1]),d(.5*m,b[K+1][0],b[K+1][1]),{kind:0,variant:1},new a(m,0,0))}u.quad(d(.506,-.32,.06),d(.506,.32,.06),d(.506,.32,.66),d(.506,-.32,.66),{kind:1,variant:1},new a(1,0,0)),u.box(.51,.69,0,.012,.03,.7,{kind:3,variant:1});for(let m of[-1,1])u.quad(d(-.44,.506*m,.24),d(.44,.506*m,.24),d(.44,.506*m,.34),d(-.44,.506*m,.34),{kind:2,variant:1},new a(0,0,m));u.quad(d(.2,.507,.06),d(.3,.507,.06),d(.3,.507,.22),d(.2,.507,.22),{kind:1,variant:1},new a(0,0,1)),u.box(-.22,1.02,0,.12,.06,.16,{kind:3,variant:1}),u.box(.12,1.015,0,.08,.05,.1,{kind:3,variant:1}),u.box(-.38,.98,.12,.04,.09,.04,{kind:3,variant:1}),u.box(.515,.74,0,.012,.025,.06,{kind:4,variant:1}),u.box(0,.43,0,1,.74,1,{kind:0,variant:2});for(let[m,K,oe,Z]of[[0,.49,1,.025],[0,-.49,1,.025],[.49,0,.025,1],[-.49,0,.025,1]])u.box(m,.83,K,oe,.06,Z,{kind:0,variant:2});u.box(-.25,.86,.1,.18,.12,.3,{kind:3,variant:2}),u.box(.05,.84,-.18,.1,.08,.12,{kind:3,variant:2});let F=new e.PlaneGeometry(.34,.5);F.rotateX(-Math.PI/2),F.rotateZ(.25),F.translate(.28,.86,.05),u.geo(F,{kind:5,variant:2},null,!0),F.dispose(),u.quad(d(.504,-.22,.06),d(.504,.22,.06),d(.504,.22,.56),d(.504,-.22,.56),{kind:1,variant:2},new a(1,0,0));for(let m of[-1,1])u.quad(d(-.45,.504*m,.46),d(.45,.504*m,.46),d(.45,.504*m,.6),d(-.45,.504*m,.6),{kind:2,variant:2},new a(0,0,m));return u.quad(d(-.504,-.4,.46),d(-.504,.4,.46),d(-.504,.4,.6),d(-.504,-.4,.6),{kind:2,variant:2},new a(-1,0,0)),u.box(.512,.6,0,.012,.025,.06,{kind:4,variant:2}),u.build()})(),ee=`attribute float kind; attribute float variant;
`,ge="float shv = fract(habInstHash() * 5.7) < 0.55 ? 1. : 2.; transformed *= (variant < 0.5 || abs(variant - shv) < 0.5) ? 1. : 0.;",Se=j(new e.MeshStandardMaterial({color:16777215,roughness:.62,metalness:.18,envMap:r,envMapIntensity:.5}),"shed",u=>{u.vertexShader=ee+`varying float vKind; varying vec3 vLP; varying vec3 vSc; varying vec3 vN0;
`+ko+u.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      ${ge}
      vKind = kind; vLP = position; vN0 = normal;
      #ifdef USE_INSTANCING
        vSc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      #else
        vSc = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
      #endif`),u.fragmentShader=`uniform float night; varying float vKind; varying vec3 vLP; varying vec3 vSc; varying vec3 vN0;
`+Fa+u.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      vec3 m = vLP * vSc; float ax = abs(vN0.x) > 0.5 ? m.z : m.x;
      float win = 0., lamp = 0., solar = 0.;
      if (vKind < 0.5) {
        diffuseColor.rgb *= 1. - 0.24 * (1. - smoothstep(0.015, 0.05, abs(fract(ax / 1.6) - 0.5) - 0.44));       // rib / panel seams
        diffuseColor.rgb *= 1. - 0.07 * (1. - smoothstep(0.004, 0.03, abs(fract(m.y / 0.9) - 0.5) - 0.46)) * step(abs(vN0.y), 0.5);
      } else if (vKind < 1.5) {
        diffuseColor.rgb *= 0.52 * (0.82 + 0.18 * smoothstep(0.06, 0.2, abs(fract(m.y / 0.3) - 0.5)));            // roller door slats
      } else if (vKind < 2.5) {
        float mu = step(0.44, abs(fract(m.x / 1.4) - 0.5)); win = 1. - mu;
        diffuseColor.rgb = mix(vec3(0.05, 0.055, 0.065), vec3(0.3), mu);
      } else if (vKind < 3.5) { diffuseColor.rgb *= 0.55; }
      else if (vKind < 4.5) { lamp = 1.; }
      else if (vKind < 5.5) { solar = 1.; diffuseColor.rgb = vec3(0.03, 0.045, 0.09); }
      else { diffuseColor.rgb *= vec3(0.42, 0.38, 0.34); }
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.92, 0.66, 0.48), (1. - smoothstep(0.1, 1.3, m.y)) * 0.6 * step(vKind, 1.5));`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor, 0.15, max(win, solar));`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
      metalnessFactor = mix(metalnessFactor, 0.6, max(win, solar));`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      float bay = step(0.3, fract(floor(m.x / 1.4) * 0.618 + vSc.x * 0.37));
      totalEmissiveRadiance += vec3(1., 0.66, 0.36) * win * habLit(fract(vSc.x * 0.37 + vSc.y * 1.31), floor(m.x / 1.4) * 0.11) * (0.4 + 1.8 * bay) + vec3(1., 0.85, 0.6) * lamp * (0.4 + 4. * night);`).replace("#include <lights_fragment_maps>",Yo)}),xe=ve("shed",ee,ge);function ze(u,{remap:A=0,baryMull:M=!0,color:b=9082530}={}){return j(new e.MeshStandardMaterial({color:b,roughness:.035,metalness:.9,envMap:r,envMapIntensity:1.4,transparent:!0,depthWrite:!1,emissive:16777215,emissiveIntensity:0}),u,d=>{d.vertexShader=(M?`attribute vec3 bary; varying vec3 vBary;
`:"")+`varying float vGY;
`+(`varying float vOh;
`+ko)+d.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
        ${M?"vBary = bary;":""} vGY = position.y; vOh = habInstHash();`),d.fragmentShader=(M?`varying vec3 vBary;
`:"")+`uniform float night; varying float vGY;
varying float vOh;
`+Fa+d.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
        float mull = ${M?"1. - smoothstep(0.035, 0.08, min(min(vBary.x, vBary.y), vBary.z))":"0."};
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.15, 0.14), mull);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.5, mull);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        totalEmissiveRadiance = emissive * vec3(1., 0.6, 0.3) * (1. - mull);
        totalEmissiveRadiance += vec3(1., 0.58, 0.26) * habLit(vOh, 0.31) * 0.22 * (1. - mull) * (1.2 - vGY);`).replace("#include <lights_fragment_maps>",Yo).replace("#include <opaque_fragment>",`
        // the sun glint on near-mirror glass overflows half float (inf), which bloom/DOF smear into a hard square: cap it
        outgoingLight = min(outgoingLight, vec3(12.));
        float fr = pow(1. - clamp(abs(dot(normalize(vViewPosition), normal)), 0., 1.), 2.2);
        float lum = dot(outgoingLight, vec3(0.3, 0.59, 0.11));
        diffuseColor.a = ${A?`clamp(opacity / ${A.toFixed(3)}, 0., 1.)`:"opacity"} * clamp(max(max(mix(0.5, 1., fr), lum * 1.4), mull), 0., 1.);
        #include <opaque_fragment>`)})}let me=O(8),tt=(()=>{let u=L({kind:1});return me.edges.forEach(([A,M])=>p(u,me.verts[A],me.verts[M],1,.0042,.006,.005,{kind:0})),me.verts.forEach(A=>h(u,A,1,.009,.008,{kind:1},5)),u.build()})(),ut=(()=>{let u=L({bary:3});return me.faces.forEach(A=>{let M=A.v.map(F=>A.c.clone().lerp(F,.97).multiplyScalar(.994)),b=A.c.clone().normalize(),d=f(b,.02).sub(b);u.tri(M[0],M[1],M[2],{bary:U},A.c,M.map(F=>F.clone().normalize().add(d).normalize()))}),u.build()})(),ot=new e.SphereGeometry(.975,28,10,0,Math.PI*2,0,Math.PI/2),bt=(()=>{let u=L({color:3,kind:1}),A=(b,d,F=!0)=>{u.geo(b,d,m=>m.y<-.5,F),b.dispose()};{let b=new e.CircleGeometry(.985,40);b.rotateX(-Math.PI/2),b.translate(0,.004,0),A(b,{color:[.5,.43,.36]})}let M=[[.62,.05],[.48,.1],[.34,.15]];M.forEach(([b,d])=>{let F=new e.CylinderGeometry(b,b*1.02,d,28);F.translate(0,d/2,0),A(F,{color:(m,K)=>K.y>.5?[.16+N()*.05,.22+N()*.05,.07]:[.62,.57,.5]})});{let b=new e.CylinderGeometry(.065,.085,.6,10);b.translate(0,.3,0),A(b,{color:[.82,.8,.76]})}for(let b of[.24,.36,.48]){let d=new e.CylinderGeometry(.083-b*.03,.083-b*.03,.035,10,1,!0);d.translate(0,b,0),A(d,{color:[.05,.05,.06],kind:1})}for(let b=0;b<7;b++){let d=b/7*Math.PI*2+.3,F=.78+b%2*.06,m=.08+b%3*.05,K=Math.cos(d)*F,oe=Math.sin(d)*F,Z=new e.BoxGeometry(.11,m,.09);Z.rotateY(-d),Z.translate(K,m/2,oe),A(Z,{color:[.84,.82,.78]});let H=new e.BoxGeometry(.114,.02,.094);H.rotateY(-d),H.translate(K,m*.62,oe),A(H,{color:[.05,.05,.06],kind:1})}for(let b=0;b<44;b++){let d=b%3,[F,m]=M[d],K=(d===2?.12:M[d+1][0]+.03)+N()*(F-(d===2?.16:M[d+1][0]+.06)),oe=N()*6.28,Z=.018+N()*.016,H=new e.IcosahedronGeometry(Z,0);H.scale(1,1.4,1),H.translate(Math.cos(oe)*K,m+Z*1.2,Math.sin(oe)*K);let we=N();u.geo(H,{color:[.12+we*.08,.2+we*.08,.06]},null,!0),H.dispose()}return u.build()})(),Ot=(()=>{let u=L({color:3});{let A=new e.CylinderGeometry(1.03,1.03,.03,64,1,!0);A.translate(0,.015,0),u.geo(A,{color:[.4,.36,.31]}),A.dispose()}{let A=new e.RingGeometry(.99,1.03,64);A.rotateX(-Math.PI/2),A.translate(0,.03,0),u.geo(A,{color:[.48,.42,.35]}),A.dispose()}{let A=new e.CylinderGeometry(1.035,1.11,.026,64,1,!0);A.translate(0,.013,0),u.geo(A,{color:()=>[.42+N()*.06,.2+N()*.03,.09]}),A.dispose()}return u.build()})(),Dt=j(new e.MeshStandardMaterial({color:14209220,roughness:.34,metalness:.6,envMap:r,envMapIntensity:.7}),"lattice",u=>{u.vertexShader=`attribute float kind; varying float vKind;
`+u.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vKind = kind;`),u.fragmentShader=`uniform float night; varying float vKind;
`+u.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      diffuseColor.rgb *= vKind > 0.5 ? 0.6 : 1.;`).replace("#include <lights_fragment_maps>",Yo)}),Nt=j(new e.MeshStandardMaterial({color:16777215,vertexColors:!0,roughness:.85,metalness:.05}),"interior",u=>{u.vertexShader=`attribute float kind; varying float vKind;${` varying float vOh;
`+ko}
`+u.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vKind = kind; vOh = habInstHash();`),u.fragmentShader=`uniform float night; varying float vKind; varying float vOh;
`+Fa+u.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1., 0.66, 0.36) * step(0.5, vKind) * (0.2 + 3.2 * habLit(vOh, 0.31));`)}),Ut=new e.MeshStandardMaterial({color:16777215,vertexColors:!0,roughness:.95});x.push(Ut);function Pt(){let u=new e.Group;u.name="bigDome";let A=new e.Mesh(tt,Dt);A.name="lattice",A.castShadow=A.receiveShadow=!0,A.customDepthMaterial=new e.MeshDepthMaterial({depthPacking:e.RGBADepthPacking});let M=new e.Mesh(bt,Nt);M.name="interior",M.castShadow=M.receiveShadow=!0;let b=new e.Mesh(Ot,Ut);b.name="base",b.receiveShadow=!0;let d=new e.Mesh(_,V);d.name="skirt",d.scale.set(.9,1,.9),d.renderOrder=-1,A.add(M,b,d);let F=ze("bigglass",{remap:.28}),m=new e.Mesh(ut,F);m.name="glass",m.receiveShadow=!0,m.castShadow=!0;let K=new e.MeshDepthMaterial({depthPacking:e.RGBADepthPacking,alphaHash:!0,opacity:0,side:e.DoubleSide});m.customDepthMaterial=K;let oe=0;Object.defineProperty(F,"opacity",{get:()=>oe,set:we=>{oe=we,K.opacity=.45*Math.min(1,Math.max(0,we/.28))},configurable:!0}),F.opacity=0;let Z=new e.MeshBasicMaterial({color:16751184,transparent:!0,opacity:0,side:e.BackSide,blending:e.AdditiveBlending,depthWrite:!1});Z.onBeforeCompile=we=>{we.uniforms.night=c,we.vertexShader=`varying float vGY; varying float vOh;
`+ko+we.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vGY = position.y; vOh = habInstHash();`),we.fragmentShader=`uniform float night; varying float vGY; varying float vOh;
`+ri+we.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb *= 2.6 * (0.35 + 1.1 * (1. - vGY)) * habLit(vOh, 0.31) / max(night, 0.02);`)},Z.customProgramCacheKey=()=>"hab-bigglow";let H=new e.Mesh(ot,Z);return H.name="glow",u.add(A,m,H),u}let se=16,ce=(()=>{let u=new e.CylinderGeometry(2.4,2.4,1,se,1,!0).rotateZ(Math.PI/2).translate(.5,0,0),A=u.toNonIndexed();return u.dispose(),A.computeVertexNormals(),A.computeBoundingSphere(),A})(),at=ze("tube",{baryMull:!1,color:8227478});at.emissive.setRGB(1.6,1.6,1.6);let rt=(()=>{let u=L({kind:1}),A=16,M=.11/62,b=F=>F/se*Math.PI*2,d=(F,m,K)=>new a(F,m*Math.sin(K),m*Math.cos(K));for(let F=0;F<=A;F++){let m=Math.min(1-M,Math.max(M,F/A)),K=2.53,oe=2.41;for(let Z=0;Z<se;Z++){let H=b(Z),we=b(Z+1),st=(H+we)/2,Ie=d(0,1,st);u.quad(d(m-M,K,H),d(m+M,K,H),d(m+M,K,we),d(m-M,K,we),{kind:0},Ie),u.quad(d(m-M,oe,H),d(m+M,oe,H),d(m+M,oe,we),d(m-M,oe,we),{kind:0},Ie.clone().negate());for(let Ge of[-1,1])u.quad(d(m+Ge*M,oe,H),d(m+Ge*M,K,H),d(m+Ge*M,K,we),d(m+Ge*M,oe,we),{kind:0},new a(Ge,0,0))}if(F%2===0||F===A)for(let Z of[-1.1,1.1])u.box(m,-2.52,Z,M*5,.16,.7,{kind:3})}u.box(.5,-1.8,0,1,.12,3.1,{kind:1});for(let F of[-1.42,1.42])u.box(.5,-1.72,F,1,.04,.08,{kind:2});for(let F of[-2.1,2.1])u.box(.5,-1.05,F,1,.08,.08,{kind:0});return u.build()})(),nt=j(new e.MeshStandardMaterial({color:13814462,roughness:.4,metalness:.55,envMap:r,envMapIntensity:.7}),"rib",u=>{u.vertexShader=`attribute float kind; varying float vKind;
`+u.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vKind = kind;`),u.fragmentShader=`uniform float night; varying float vKind;
`+u.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      diffuseColor.rgb *= vKind > 0.5 && vKind < 1.5 ? vec3(0.55, 0.5, 0.45) : (vKind > 2.5 ? vec3(0.45, 0.4, 0.36) : vec3(1.));`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1., 0.72, 0.45) * step(1.5, vKind) * (1. - step(2.5, vKind)) * (0.2 + 3. * night);`).replace("#include <lights_fragment_maps>",Yo)});[Me,R,le,ke,De,Oe,G,w,_,$,ce,rt,tt,ut,bt,Ot].forEach(u=>u.computeBoundingSphere()),Object.assign(C,{habShell:v(Me),habGlass:v(R),habFrame:v(De),ringPad:v(G),skirt:v(_),shed:v($),tube:v(ce),rib:v(rt),bigDome:{lattice:v(tt),glass:v(ut),glow:v(ot),interior:v(bt),base:v(Ot)}});function He(u){[...x,at].forEach(A=>{"envMap"in A&&A!==Ut&&A!==g&&A!==Nt&&(A.envMap=u,A.needsUpdate=!0)})}return{night:c,tris:C,setEnv:He,habShellGeo:Me,habShellMat:de,habShellDepthMat:J,habShellGeoHi:le,habShellMatFar:q,habGlassGeo:R,habGlassMat:k,habGlassGeoHi:ke,habGlassMatFar:P,habFrameGeo:De,habFrameMat:X,habFrameDepthMat:W,habFrameGeoFar:Oe,ringPadGeo:G,ringPadGeoFar:w,ringPadMat:g,skirtGeo:_,skirtMat:V,bigDome:Pt,shedGeo:$,shedMat:Se,shedDepthMat:xe,tubeGeo:ce,tubeMat:at,ribGeo:rt,ribMat:nt}}var po={x:0,y:-6e3,z:0},vn=.1,oo={land:[[55,-150],[15,-168]],build:[-25,-100]},ii=`
float h3(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}`,bc=`
float n3(vec3 x){vec3 i=floor(x);vec3 f=fract(x);f=f*f*(3.0-2.0*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n3(p);p*=2.03;a*=.5;}return v;}`,wc=`
vec2 zOff(float z){ return z * vec2(7.31, 3.17); }
float fbm(vec3 p){ return nzFbm(p.xy + zOff(p.z), 0.); }`;function li({THREE:e,renderer:t,scene:r,cam:s,planets:a,sunLight:c,ambient:C,hemi:x,files:L,HIGH:v,lateRockets:N,lodPath:O,nz:p=null}){let h=new e.Vector3(po.x,po.y,po.z),f=ii+(p?"":bc),U=L.dtmN||512,j=new e.Group;j.position.copy(h),j.visible=!1,r.add(j),c.castShadow=!0;{let pe=c.shadow,Ue=pe.camera;pe.mapSize.set(v?4096:2048,v?2048:1024),pe.bias=-5e-4,pe.normalBias=.35,Ue.left=-390,Ue.right=390,Ue.near=60,Ue.far=1300}r.fog=new e.Fog(0,1e8,1e9);let ve=(()=>{let pe=7;return()=>(pe=pe*16807%2147483647)/2147483647})(),he=new e.Vector3,Y=0,D=null,ne=null,te=Promise.all([import("./rockets-UFHSZPE3.js"),import("./foot-model-starship-YAY5VX4O.js"),import("./foot-model-kit-W4SB7ESC.js")]).then(([pe,Ue,De])=>ne={createRockets:pe.createRockets,foot:{buildStarships:Ue.buildStarships,mergeAll:De.mergeAll,steel:{STEEL_FLAT:Ue.STEEL_FLAT,steelUniforms:Ue.steelUniforms,steelShader:Ue.steelShader}}}).catch(pe=>console.warn("film rockets:",pe)),Q={tDtm:{value:null},tHi:{value:null},tCtx:{value:null},uOn:{value:new e.Vector3(0,0,0)},uHB0:{value:0},tMars:a.mars.material.uniforms.tMap},Ae=a.air&&a.air.uniforms.dome||{uSun:{value:new e.Vector3(0,1,0)},uK:{value:1},uAmb:{value:1},uOrigin:{value:h.clone()}},Ce=[0,0,0],Ve=500;{let pe=(Ue,De,Oe)=>{let _e=new e.DataTexture(new Uint8Array([Ue,De,Oe,255]),1,1);return _e.needsUpdate=!0,_e};Q.tDtm.value=pe(128,0,0),Q.tHi.value=pe(128,128,128),Q.tCtx.value=pe(128,128,128)}function E(pe){let Ue=new e.WebGLRenderTarget(4,1,{depthBuffer:!1,minFilter:e.NearestFilter,magFilter:e.NearestFilter,generateMipmaps:!1}),De=new e.ShaderMaterial({uniforms:{tDtm:{value:pe}},toneMapped:!1,depthTest:!1,depthWrite:!1,vertexShader:"void main(){ gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:`uniform sampler2D tDtm; void main(){ float k=floor(gl_FragCoord.x); vec2 o=vec2(mod(k,2.),floor(k*.5));
      vec2 uv=(vec2(${U/2-.5})+o)/${U}.; gl_FragColor=texture2D(tDtm,vec2(uv.x*.5+.5,uv.y)); }`}),Oe=new e.Mesh(new e.PlaneGeometry(2,2),De),_e=new e.Scene;Oe.frustumCulled=!1,_e.add(Oe);let Ke=new Uint8Array(16),de=t.getRenderTarget();t.setRenderTarget(Ue),t.render(_e,s),t.readRenderTargetPixels(Ue,0,0,4,1,Ke),t.setRenderTarget(de),Ue.dispose(),De.dispose(),Oe.geometry.dispose();let q=k=>(Ke[k*4]*256+Ke[k*4+1])/65535;return-2664.712+352.3924*(((q(0)+q(1))/2+(q(2)+q(3))/2)/2)}let be=null;function T(){if(be)return be;let pe=t.capabilities.getMaxAnisotropy(),Ue=Oe=>{try{t.initTexture(Oe)}catch{}},De=(Oe,_e,Ke)=>new Promise(de=>{if(!Oe)return de();Do(e,Oe,{flipY:!0}).then(q=>{Ke(q),Ue(q),Ce[_e]=performance.now(),de()},()=>de())});return be=Promise.all([De(L.dtm,0,Oe=>{Oe.colorSpace=e.NoColorSpace,Oe.magFilter=Oe.minFilter=e.NearestFilter,Oe.generateMipmaps=!1,Oe.flipY=!0,Q.tDtm.value=Oe,Q.uHB0.value=E(Oe)}),De(L.hiBump,1,Oe=>{Oe.colorSpace=e.NoColorSpace,Oe.anisotropy=pe,Q.tHi.value=Oe}),De(L.ctxBump,2,Oe=>{Oe.colorSpace=e.NoColorSpace,Oe.anisotropy=pe,Q.tCtx.value=Oe})])}let Me=()=>{let pe=performance.now(),Ue=De=>De?pt(pe-De,0,Ve):0;Q.uOn.value.set(Ue(Ce[0]),Ue(Ce[1]),Ue(Ce[2]))};function*R(){T();let pe=`
uniform sampler2D tDtm, tHi, tCtx, tMars; uniform vec3 uOn; uniform float uHB0; // uHB0 = hB(vec2(0.)), read back once after the DTM loads
// 16-bit heights live in R (hi byte) and G (lo byte); filter by hand so the bytes never blend across a carry
float dtmTap(vec2 uv, float side){ vec2 t=vec2(uv.x*.5+side*.5, uv.y); vec4 c=texture2D(tDtm,t); return (c.r*255.*256.+c.g*255.)/65535.; }
float dtmBil(vec2 uv, float side){ vec2 p=uv*${U}.-.5, f=fract(p), i=floor(p);
  float a=dtmTap((i+vec2(.5,.5))/${U}.,side), b=dtmTap((i+vec2(1.5,.5))/${U}.,side), c=dtmTap((i+vec2(.5,1.5))/${U}.,side), d=dtmTap((i+vec2(1.5,1.5))/${U}.,side);
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float hA(vec2 p){ return -2621.547+62.5074*dtmBil(vec2(p.x/1600.+.5,.5-p.y/1600.),0.); }   // HiRISE DTM, metres (areoid)
float hB(vec2 p){ return -2664.712+352.3924*dtmBil(vec2(p.x/12000.+.5,.5-p.y/12000.),1.); } // CTX DTM
float terrH(vec2 p){
  float b=hB(p), a=hA(p), wa=1.-smoothstep(560.,780.,max(abs(p.x),abs(p.y)));
  float h=mix(b,a,wa)-uHB0;
  float d=length(p);
  return uOn.x*h*smoothstep(330.,620.,d)            // the city's graded pad eases back into the real ground
    *(1.-smoothstep(JF0,JF1,d));                      // and the far band flattens onto the sky dome's ground (no step at the mesh edge)
}`,Ue=`const float JF0=3300., JF1=4400.;
`;{let B=v?420:210,ie=B+1,fe=9e3,Te=fe/B,Le=new Float32Array(ie*ie*3),ft=new Uint32Array(B*B*6);for(let wt=0,Tt=0;wt<ie;wt++){let Ze=-fe/2+wt*Te;for(let Ye=0;Ye<ie;Ye++,Tt+=3)Le[Tt]=-fe/2+Ye*Te,Le[Tt+2]=Ze}for(let wt=0,Tt=0;wt<B;wt++)for(let Ze=0;Ze<B;Ze++,Tt+=6){let Ye=Ze+ie*wt,Vt=Ye+ie,uo=Vt+1,ue=Ye+1;ft[Tt]=Ye,ft[Tt+1]=Vt,ft[Tt+2]=ue,ft[Tt+3]=Vt,ft[Tt+4]=uo,ft[Tt+5]=ue}let Bt=new e.BufferGeometry;Bt.setIndex(new e.BufferAttribute(ft,1)),Bt.setAttribute("position",new e.BufferAttribute(Le,3)),Bt.boundingSphere=new e.Sphere(new e.Vector3,fe*.7072),Bt.boundingBox=new e.Box3(new e.Vector3(-fe/2,0,-fe/2),new e.Vector3(fe/2,0,fe/2));let Rt=new e.MeshStandardMaterial({roughness:.95,metalness:0});Rt.customProgramCacheKey=()=>"jezeroTerrain",Rt.onBeforeCompile=wt=>{Object.assign(wt.uniforms,Q),p&&(wt.uniforms.tNz={value:p}),Object.assign(wt.uniforms,{uJSun:Ae.uSun,uJK:Ae.uK,uJAmb:Ae.uAmb,uJOrigin:Ae.uOrigin}),wt.vertexShader=Ue+pe+`
varying vec3 vTP; varying vec3 vTN;
`+wt.vertexShader.replace("#include <beginnormal_vertex>",`vec3 objectNormal; { vec2 p=position.xz; float e=8.;
          objectNormal=normalize(vec3(-(terrH(p+vec2(e,0.))-terrH(p-vec2(e,0.)))/(2.*e),1.,-(terrH(p+vec2(0.,e))-terrH(p-vec2(0.,e)))/(2.*e))); vTN=objectNormal; }
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3( tangent.xyz );
        #endif`).replace("#include <begin_vertex>",`#include <begin_vertex>
transformed.y+=terrH(position.xz)-dot(position.xz,position.xz)/(2.*3389500.); vTP=transformed;`),wt.fragmentShader=Ue+pe+`
varying vec3 vTP; varying vec3 vTN;
uniform vec3 uJSun, uJOrigin; uniform float uJK, uJAmb;
`+f+rn(!!p)+(p?wc:"")+`
      // greyscale orbital images -> height for shading only
      float bumpL(vec2 p){ float a=uOn.y*(1.-smoothstep(640.,790.,max(abs(p.x),abs(p.y)))), b=uOn.z*(1.-smoothstep(5000.,5900.,max(abs(p.x),abs(p.y))));
        float hb=texture2D(tCtx,vec2(p.x/12000.+.5,.5-p.y/12000.)).r, ha=texture2D(tHi,vec2(p.x/1600.+.5,.5-p.y/1600.)).r;
        return mix(.5,mix(hb,ha,a),max(a,b)); }
      // fbm with each octave faded to its mean once it nears a pixel (fw = base-octave cycles per pixel): no far shimmer
      ${p?"float fbmBL(vec3 p, float fw){ return mix(.484, nzFbm(p.xy + zOff(p.z), fw), 1.-smoothstep(.3,.6,fw)); }":"float fbmBL(vec3 p, float fw){ float v=0.,a=.5; for(int i=0;i<5;i++){ float k=1.-smoothstep(.3,.6,fw); v+=a*(k>0.? mix(.5,n3(p),k) : .5); p*=2.03; fw*=2.03; a*=.5; } return v; }"}
      vec3 tA; float tR;
    `+wt.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
        { vec2 p=vTP.xz; float d=length(p);
          // colour: the colour map's own hue for Jezero (sampled wide so it's a tint, not pixels), then regolith variety on top
          vec3 hue=textureLod(tMars,vec2((77.46+180.)/360.,(18.45+90.)/180.),5.).rgb;
          float n1=fbm(vec3(p*.004,1.)), n2=fbm(vec3(p*.03,7.)), n3=fbmBL(vec3(p*.35,3.),max(length(fwidth(p)),1e-3)*.35);
          vec3 fines=vec3(.62,.38,.22), rust=vec3(.45,.21,.11), sand=vec3(.16,.11,.09), bed=vec3(.7,.55,.42);
          vec3 c=mix(fines,rust,smoothstep(.35,.7,n1));
          c=mix(c,sand,smoothstep(.62,.8,n2)*.75);                        // dark basaltic sand drifts
          float slope=1.-vTN.y; c=mix(c,bed,smoothstep(.05,.25,slope)*.6);  // steep faces expose paler bedrock
          c*=.85+.3*n3; c=mix(c,c*hue/max(dot(hue,vec3(.33)),.05)*.42,.35);
          c=mix(c*1.08+.02,c,smoothstep(240.,300.,d));                     // the graded pad reads a touch paler, compacted
          tA=c*.85; tR=mix(.9,1.,n3);
          diffuseColor.rgb=tA; }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor=tR;`).replace("#include <fog_fragment>",`#ifdef USE_FOG
        { vec3 roF=cameraPosition-uJOrigin, dvF=vTP-roF; float dF=length(dvF);           // sky.js jezHaze: the dome's floor hazes the same way
          gl_FragColor.rgb=mix(gl_FragColor.rgb,jezHazeCol(dvF/dF,normalize(uJSun),uJK),jezHaze(dF,roF.y,fogNear,fogFar)); }
        #endif`).replace("#include <dithering_fragment>",`#include <dithering_fragment>
        { float fwJ=max(length(fwidth(vTP.xz)),1.), wJ=smoothstep(JF0,JF1,length(vTP.xz));   // fwidth in uniform flow
          if(wJ>0.){ vec3 ro=cameraPosition-uJOrigin, dv=vTP-ro, sJ=normalize(uJSun); float dJ=length(dv);
            vec3 gJ=mix(jezLit(vec3(vTP.x,0.,vTP.z),fwJ,sJ,uJAmb),jezHazeCol(dv/dJ,sJ,uJK),jezHaze(dJ,ro.y,fogNear,fogFar)); // the same haze as the mesh: only the ground shading blends
            gl_FragColor.rgb=mix(gl_FragColor.rgb,gJ,wJ); } }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        { vec2 p=vTP.xz; float w=max(length(fwidth(p)),1e-3), e=max(.3,w*.7);
          float gx=(bumpL(p+vec2(e,0.))-bumpL(p-vec2(e,0.)))/(2.*e), gz=(bumpL(p+vec2(0.,e))-bumpL(p-vec2(0.,e)))/(2.*e);
          float k=mix(9.,2.5,smoothstep(1.,6.,w));                          // metres of relief per unit brightness, gentler when far
          // pebbles + wind ripples up close
          float fade=1.-smoothstep(.15,.8,w);
          if(fade>.001){ float r=sin(dot(p,vec2(.9,.43))*2.6+fbm(vec3(p*.2,2.))*6.)*.5+.5;
            gx+=fade*(fbm(vec3(p*3.,5.))-.5)*.6+fade*r*.08; gz+=fade*(fbm(vec3(p*3.+9.,5.))-.5)*.6; }
          normal=normalize(normal+(viewMatrix*vec4(-gx*k*.1,0.,-gz*k*.1,0.)).xyz); }`)};let Gt=new e.Mesh(Bt,Rt);Gt.receiveShadow=!0,j.add(Gt)}let De={sunDir:{value:new e.Vector3},night:{value:0}},Oe=new e.Mesh(new e.SphereGeometry(7e3,48,24),new e.ShaderMaterial({side:e.BackSide,depthWrite:!1,fog:!1,uniforms:De,vertexShader:"varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`uniform vec3 sunDir; uniform float night; varying vec3 vD; ${ii}
  void main(){ float e=clamp(vD.y,0.,1.), sd=max(dot(vD,sunDir),0.);
    vec3 dayC=mix(vec3(0.78,0.54,0.36),vec3(0.36,0.22,0.15),pow(e,0.6));
    vec3 duskC=mix(vec3(0.2,0.14,0.13),vec3(0.015,0.015,0.03),pow(e,0.45));
    vec3 c=mix(dayC,duskC,night)+vec3(0.3,0.5,0.9)*pow(sd,22.)*(0.2+night*0.55)+vec3(0.5,0.6,0.8)*pow(sd,160.)*0.6;
    c+=vec3(0.9)*step(0.9975,h3(floor(vD*500.)))*smoothstep(0.5,1.,night)*smoothstep(0.05,0.3,e);
    gl_FragColor=vec4(c,1.); }`}));j.add(Oe),yield;let _e=[62,132,204],Ke=8,de=[[0,0,20,.02]],q=[];for(let B=0;B<4;B++){let ie=Math.PI/8+B*Math.PI/2;de.push([Math.cos(ie)*96,Math.sin(ie)*96,15,.26+B*.08]),q.push(ie)}let S=(B,ie)=>Math.abs(((B-ie)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI),k=[],P=[];for(let B=34;B<238;B+=14){let ie=B*.11;for(;ie<B*.11+Math.PI*2-.05;){let fe=Math.min(6.6,2.6+ve()*3.2+5*Math.exp(-B/70)),Te=Math.cos(ie)*B,Le=Math.sin(ie)*B,ft=[...Array(Ke)].some((Gt,wt)=>S(ie,wt*Math.PI/4)*B<fe+4),Bt=B<86&&q.some(Gt=>S(ie,Gt)*B<fe+3.5);if(!(ft||Bt||_e.some(Gt=>Math.abs(B-Gt)<fe+3.5)||de.some(([Gt,wt,Tt])=>Math.hypot(Te-Gt,Le-wt)<Tt+fe+3))&&ve()>.1){let Gt=.06+B/238*.58+ve()*.08;B>175&&ve()<.28?P.push({x:Te,z:Le,w:8+ve()*4,d:5,h:2.5+ve()*2.5,rot:ie,bt:Gt}):k.push({x:Te,z:Le,r:fe,ys:.72+ve()*.35,rot:ve()*6.28,bt:Gt,seed:ve()*50})}ie+=(2*fe+2.6)/B}}let X={night:{value:0}},J=ni({THREE:e,renderer:t});yield;let W=si({THREE:e,renderer:t,envMap:J,frameDetail:"low"});yield,k.forEach(B=>B.col=new e.Color().setHSL(.08,.06+ve()*.06,.72+ve()*.16)),P.forEach(B=>B.col=new e.Color().setHSL(.07,.08,.55+ve()*.15));let I=(B,ie)=>B.bt-ie.bt,G=[...k].sort(I),w=[...P].sort(I);v||G.forEach((B,ie)=>B.skip=ie%2===1),G.forEach(B=>{(oo.land.some(([ie,fe])=>Math.hypot(B.x-ie,B.z-fe)<B.r+16)||Math.hypot(B.x-oo.build[0],B.z-oo.build[1])<B.r+30)&&(B.skip=!0)});let g=G.filter(B=>!B.skip),_=.028,V=O?O():[];g.forEach(B=>{let ie=1/0;for(let fe of V)ie=Math.min(ie,Math.hypot(fe.x-B.x,fe.y,fe.z-B.z));B.near=!V.length||B.r/ie>_});let $=(B,ie)=>{let fe=Math.max(1,B.length),Te=(ft,Bt)=>{let Rt=new e.InstancedMesh(ft,Bt,fe);return Rt.count=0,Rt},Le={list:B,shell:Te(ie?W.habShellGeoHi:W.habShellGeo,ie?W.habShellMat:W.habShellMatFar),glass:Te(ie?W.habGlassGeoHi:W.habGlassGeo,ie?W.habGlassMat:W.habGlassMatFar),frame:Te(ie?W.habFrameGeo:W.habFrameGeoFar,W.habFrameMat),pad:Te(ie?W.ringPadGeo:W.ringPadGeoFar,W.ringPadMat)};return Le.shell.customDepthMaterial=W.habShellDepthMat,Le.glass.receiveShadow=Le.frame.receiveShadow=!0,Le.frame.castShadow=!1,Le.shell.castShadow=Le.shell.receiveShadow=Le.pad.castShadow=Le.pad.receiveShadow=!0,B.forEach((ft,Bt)=>Le.shell.setColorAt(Bt,ft.col)),Le},ee=[$(g.filter(B=>B.near),!0),$(g.filter(B=>!B.near),!1)],ge=new e.InstancedMesh(W.skirtGeo,W.skirtMat,g.length),Se=new e.InstancedMesh(W.shedGeo,W.shedMat,P.length);Se.customDepthMaterial=W.shedDepthMat,w.forEach((B,ie)=>Se.setColorAt(ie,B.col));let xe=B=>new e.Sphere(new e.Vector3(0,10,0),B),ze=ee.flatMap(B=>[B.shell,B.glass,B.frame,B.pad]);[...ze,ge,Se].forEach(B=>B.boundingSphere=xe(270)),yield,j.add(...ze,ge,Se),Se.castShadow=Se.receiveShadow=!0;let me=[],tt=[],ut=[];_e.forEach(B=>{let ie=[];for(let fe=0;fe<=200;fe++){let Te=fe/200*Math.PI*2;if(ie.push(new e.Vector3(Math.cos(Te)*B,.4,Math.sin(Te)*B)),fe%2===0)for(let Le of[-2.6,2.6])me.push(Math.cos(Te)*(B+Le),1.6,Math.sin(Te)*(B+Le)),tt.push(.04+B/236*.55+fe/200*.08)}ut.push([ie,.02+B/236*.55])});for(let B=0;B<Ke;B++){let ie=B*Math.PI/4,fe=[new e.Vector3(Math.cos(ie)*20,.4,Math.sin(ie)*20),new e.Vector3(Math.cos(ie)*250,.4,Math.sin(ie)*250)];ut.push([fe,0]);for(let Te=24;Te<250;Te+=4)for(let Le of[-3,3])me.push(Math.cos(ie)*Te+Math.cos(ie+1.5708)*Le,1.6,Math.sin(ie)*Te+Math.sin(ie+1.5708)*Le),tt.push(.02+Te/250*.62)}let ot=ut.map(([B,ie])=>{let fe=new e.Line(new e.BufferGeometry().setFromPoints(B),new e.LineBasicMaterial({color:16756848,transparent:!0,opacity:0}));return fe.userData.bt=ie,j.add(fe),fe}),bt={g:{value:0},night:{value:0},t:{value:0}},Ot=(B,ie)=>new e.ShaderMaterial({transparent:!0,depthWrite:!1,blending:e.AdditiveBlending,uniforms:bt,vertexShader:B,fragmentShader:ie}),Dt="varying vec3 vC; varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vC*vA*smoothstep(.5,.05,d)*2.4,1.); }";{let B=new e.BufferGeometry;B.setAttribute("position",new e.Float32BufferAttribute(me,3)),B.setAttribute("bt",new e.Float32BufferAttribute(tt,1)),j.add(new e.Points(B,Ot("attribute float bt; uniform float g; uniform float night; varying vec3 vC; varying float vA; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vC=vec3(1.,0.66,0.3); vA=smoothstep(bt,bt+0.025,g)*(0.15+0.85*night); gl_PointSize=clamp(520./-mv.z,1.2,6.); gl_Position=projectionMatrix*mv; }",Dt)))}{let B=[],ie=[];k.filter(Te=>Te.r>5).forEach(Te=>{let Le=ve();Te.skip||(B.push(Te.x,Te.r*Te.ys+.6,Te.z),ie.push(Te.bt+.16,Le))});let fe=new e.BufferGeometry;fe.setAttribute("position",new e.Float32BufferAttribute(B,3)),fe.setAttribute("bs",new e.Float32BufferAttribute(ie,2)),j.add(new e.Points(fe,Ot("attribute vec2 bs; uniform float g; uniform float t; uniform float night; varying vec3 vC; varying float vA; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vC=vec3(1.,0.12,0.06); vA=step(bs.x,g)*step(0.55,fract(t*0.7+bs.y))*(0.3+0.7*night)*1.6; gl_PointSize=clamp(900./-mv.z,2.,9.); gl_Position=projectionMatrix*mv; }",Dt)))}let Nt=new e.SphereGeometry(1,32,14,0,Math.PI*2,0,Math.PI/2),Ut=de.map(([B,ie,fe,Te])=>{let Le=W.bigDome();return Le.position.set(B,0,ie),Le.scale.setScalar(fe),j.add(Le),{g:Le,lattice:Le.getObjectByName("lattice"),glass:Le.getObjectByName("glass"),glow:Le.getObjectByName("glow"),bt:Te}}),Pt=q.map((B,ie)=>{let fe=new e.Group;fe.position.set(Math.cos(B)*19,2.6,Math.sin(B)*19),fe.rotation.y=-B;let Te=new e.Mesh(W.ribGeo,W.ribMat);return Te.castShadow=Te.receiveShadow=!0,fe.add(new e.Mesh(W.tubeGeo,W.tubeMat),Te),j.add(fe),{g:fe,bt:.12+ie*.07}}),se=[];for(let B=262;B<345;B+=4.2)for(let ie=.25;ie<1.35;ie+=3.2/B)se.push({x:Math.cos(ie)*B,z:Math.sin(ie)*B,bt:.22+(B-262)/83*.22+(ie-.25)*.12});se.sort(I);let ce=new e.InstancedMesh(new e.BoxGeometry(3,.1,2.2).translate(0,1.2,0),new e.MeshStandardMaterial({color:1451068,metalness:.85,roughness:.22,emissive:330260}),se.length);ce.castShadow=ce.receiveShadow=!0,ce.boundingSphere=xe(360),j.add(ce),yield;let at=new e.MeshStandardMaterial({color:15770458,emissive:3807744,roughness:.6}),rt=k.filter(B=>B.r>4.2&&!B.skip),nt=rt.filter((B,ie)=>ie%Math.max(1,Math.floor(rt.length/20))===3).slice(0,20).map((B,ie)=>{let fe=new e.Group;fe.position.set(B.x+B.r+2,0,B.z+2);let Te=Math.max(22,B.r*B.ys+16),Le=new e.Mesh(new e.BoxGeometry(1,Te,1).translate(0,Te/2,0),at),ft=new e.Group;return ft.position.y=Te,ft.add(new e.Mesh(new e.BoxGeometry(30,.8,.8).translate(8,0,0),at),new e.Mesh(new e.BoxGeometry(3,2.2,2).translate(-6,-.8,0),at),new e.Mesh(new e.BoxGeometry(.08,10,.08).translate(18,-5,0),at)),fe.add(Le,ft),fe.traverse(Bt=>{Bt.isMesh&&(Bt.castShadow=!0)}),j.add(fe),{g:fe,jib:ft,bt:B.bt,ph:ie*1.7}}),He=null,u=(B=!0)=>He=ne.createRockets({THREE:e,foot:ne.foot,colony:j,envMap:J,high:v,sites:oo,light:B});yield,ne?u():te.then(()=>{ne&&(u(!1),N(He))}),yield;let A=vs({THREE:e,colony:j,layout:ai({high:v,rockets:!0}),envMap:J,high:v,arrive:vn,hideLines:ot,solar:ce}),M=-1,b=new e.Matrix4,d=new e.Quaternion,F=new e.Vector3(0,1,0),m=new e.Vector3,K=new e.Vector3,oe=new e.Quaternion,Z=new e.Color,H=new e.Color(.78,.54,.36),we=new e.Color(.2,.14,.13),st=new e.Quaternion().setFromEuler(new e.Euler(0,0,.5)),Ie=(B,ie)=>{let fe=0;for(;fe<B.length&&B[fe].bt<ie;)fe++;return fe},Ge=e.MathUtils.degToRad(.1),Pe=new e.Color(16773596),je=new e.Color(1,.66,.42),ae=new e.Vector3,Be=new e.Vector3,qe=new e.Vector3,Ct=new e.Vector3,gt=new e.Vector3,Xt=1;function Mo(){let B=He&&He.launch,ie=B?B.light.k:0;ae.copy(he),ie>.001&&(gt.copy(B.light.pos),gt.y=Math.max(gt.y,4),ae.lerp(gt.normalize(),pt(ie,0,1))),ae.y=Math.max(ae.y,.035),ae.normalize();let fe=Math.round(Math.asin(ae.y)/Ge)*Ge,Te=Math.round(Math.atan2(ae.x,ae.z)/Ge)*Ge;if(ae.set(Math.cos(fe)*Math.sin(Te),Math.sin(fe),Math.cos(fe)*Math.cos(Te)),c.color.copy(Pe).lerp(je,ie),c.intensity=e.MathUtils.lerp(Xt,.28*(B?B.light.i:0),ie),ae.equals(Be))return!1;Be.copy(ae);let Le=c.shadow.camera,ft=390*Math.max(ae.y,.06)+80;return Le.top!==ft&&(Le.top=ft,Le.bottom=-ft,Le.updateProjectionMatrix()),ir(c,h,ae,600,qe,Ct),!0}function So(B,ie,fe=B){Me();let Te=Math.min(B,1),Le=Math.max(0,(Te-vn)/(1-vn)),ft=Y=pt(Le,.35,.95),Bt=e.MathUtils.lerp(.34,-.05,pt(Le,.05,1));Oe.visible=!1,he.set(-Math.cos(Bt),Math.sin(Bt),-Math.cos(Bt)*.22).normalize(),De.sunDir.value.copy(he),De.night.value=ft,bt.g.value=Le,bt.night.value=ft,bt.t.value=ie,X.night.value=ft,W.night.value=ft,r.fog.color.copy(Z.copy(H).lerp(we,ft)),r.fog.near=500,r.fog.far=4200,Xt=e.MathUtils.lerp(2.2,.1,ft),C.intensity=e.MathUtils.lerp(.5,.1,ft),x.intensity=e.MathUtils.lerp(1.5,.12,ft),x.color.copy(Z),a.air&&a.air.hemi&&a.air.hemi(x.color),W.tubeMat.emissiveIntensity=ft*.35,He&&He.update(fe,ie,ft),A.update(Le,ie,ft,Te);for(let Ze=0;Ze<nt.length;Ze++){let Ye=nt[Ze];Ye.jib.rotation.y=Ye.ph+Le*46+ie*.15}let Rt=Mo();if(Math.abs(Te-M)<1e-4)return Rt;M=Te;for(let Ze=0;Ze<ee.length;Ze++){let Ye=ee[Ze],Vt=Ye.list,uo=Ie(Vt,Le),ue=Ie(Vt,Le-.02),ye=Ie(Vt,Le-.07);for(let We=0;We<uo;We++){let Xe=Vt[We],$e=lo((Le-Xe.bt)/.03),Mt=lo((Le-Xe.bt-.02)/.06),vt=lo((Le-Xe.bt-.07)/.08);d.setFromAxisAngle(F,Xe.rot),b.compose(m.set(Xe.x,0,Xe.z),d,K.set(Xe.r,$e,Xe.r)),Ye.pad.setMatrixAt(We,b),We<ue&&(b.compose(m.set(Xe.x,.45,Xe.z),d,K.set(Xe.r*1.015,Xe.r*Xe.ys*Mt*1.015,Xe.r*1.015)),Ye.frame.setMatrixAt(We,b)),We<ye&&(b.compose(m.set(Xe.x,.45,Xe.z),d,K.set(Xe.r,Xe.r*Xe.ys*vt,Xe.r)),Ye.shell.setMatrixAt(We,b),Ye.glass.setMatrixAt(We,b))}Ye.pad.count=uo,Ye.frame.count=ue,Ye.shell.count=Ye.glass.count=ye,Ye.shell.instanceMatrix.needsUpdate=Ye.glass.instanceMatrix.needsUpdate=Ye.frame.instanceMatrix.needsUpdate=Ye.pad.instanceMatrix.needsUpdate=!0}let Gt=Ie(g,Le);for(let Ze=0;Ze<Gt;Ze++){let Ye=g[Ze];d.setFromAxisAngle(F,Ye.rot),b.compose(m.set(Ye.x,0,Ye.z),d,K.set(Ye.r,lo((Le-Ye.bt)/.03),Ye.r)),ge.setMatrixAt(Ze,b)}ge.count=Gt;let wt=Ie(w,Le-.04);for(let Ze=0;Ze<wt;Ze++){let Ye=w[Ze],Vt=lo((Le-Ye.bt-.04)/.07);d.setFromAxisAngle(F,-Ye.rot),b.compose(m.set(Ye.x,0,Ye.z),d,K.set(Ye.w,Ye.h*Vt,Ye.d)),Se.setMatrixAt(Ze,b)}Se.count=wt,ge.instanceMatrix.needsUpdate=Se.instanceMatrix.needsUpdate=!0;let Tt=Ie(se,Le);for(let Ze=0;Ze<Tt;Ze++){let Ye=se[Ze],Vt=lo((Le-Ye.bt)/.04);b.compose(m.set(Ye.x,0,Ye.z),st,K.set(1,Vt,1)),ce.setMatrixAt(Ze,b)}return ce.count=Tt,ce.instanceMatrix.needsUpdate=!0,ot.forEach(Ze=>Ze.material.opacity=pt(Le,Ze.userData.bt,Ze.userData.bt+.06)*(.15+.85*ft)),Ut.forEach(Ze=>{let Ye=lo((Le-Ze.bt)/.1),Vt=pt(Le,Ze.bt+.1,Ze.bt+.18);Ze.lattice.scale.set(1,Math.max(.001,Ye),1),Ze.g.visible=Ye>0,Ze.glass.material.opacity=Vt*.28,Ze.glow.material.opacity=Vt*ft*.28}),Pt.forEach(Ze=>{let Ye=lo((Le-Ze.bt)/.08);Ze.g.scale.set(Math.max(.001,Ye*62),1,1),Ze.g.visible=Ye>0}),nt.forEach(Ze=>{let Ye=Math.min(lo((Le-Ze.bt+.08)/.04),1-lo((Le-Ze.bt-.2)/.04));Ze.g.scale.set(1,Math.max(.001,Ye),1),Ze.g.visible=Ye>.01}),!0}D={build:So,cranes:nt,get rockets(){return He}}}let le=null;function ke(){return D?!0:(le=le||R(),le.next().done)}function Qe(){for(;!ke(););}return{group:j,step:ke,ensure:Qe,loadMaps:T,rockReady:te,get api(){return D},get sun(){return he},get night(){return Y},get done(){return!!D}}}var pn={grade:{exposure:-.7,contrast:1.08,saturation:.96,warmth:.12,tint:.01,lift:.005,gamma:.98,gain:1.11},lens:{bloomStrength:.89,bloomThreshold:1.26,vignette:.61,grain:.084},beats:{austin:{exposure:.11,warmth:.62},space:{exposure:1.1,warmth:-.53},marsOrbit:{exposure:.76,warmth:.09},colony:{exposure:.45,warmth:.69}}};var xn=[{pr:.75,post:0,trails:!1,shadow:1024,every:3,keep:.4},{pr:1,post:1,trails:!1,shadow:2048,every:2,keep:.6},{pr:1,post:2,trails:!0,shadow:2048,every:1,keep:1},{pr:1,post:3,trails:!0,shadow:4096,every:1,keep:1},{pr:1.25,post:3,trails:!0,shadow:4096,every:1,keep:1},{pr:1.5,post:3,trails:!0,shadow:4096,every:1,keep:1}],ci=xn.length-1,ui=14,yc=9,gn=20,Mc=250,Sc=3,go=40,Ac=1500,Cc=4e3,Dc=15e3,zc=6e4,Pc=600,fi=33;function hi({high:e=!0,top:t=null,start:r=null,apply:s,hold:a=()=>!1,holdUp:c=()=>!1,capOK:C=()=>!1,gpu:x=()=>null}={}){let v=(typeof location<"u"?new URLSearchParams(location.search):new URLSearchParams).get("perf"),N=v==="log"||Ht,O=v==="off"||ns,p=/^[0-5]$/.test(v||"")?+v:null,h=t!=null?Math.max(0,Math.min(ci,t)):e?ci:2,f=p??(r!=null?Math.max(0,Math.min(h,r)):h),U=h,j=0,ve=0,he=0,Y=0,D=-1e9,ne=0,te=-1,Q=new Float32Array(go),Ae=new Float32Array(go),Ce=0,Ve=0,E=0,be=0,T=0,Me=0,R={level:f,ceil:U,p90:0,med:0,steps:0,gpu:null,capped:!1,coarse:!1},le=(...S)=>{N&&console.log("[film perf]",...S)},ke=new Float32Array(8),Qe=0,pe=0,Ue=0,De=-1e9,Oe=!1;function _e(S){if(Ue++,S<2&&(De=Ue),Oe=Ue-De<120,!Oe)return Qe=0,S;if(ke[pe]=S,pe=pe+1&7,Qe<8&&Qe++,Qe<8)return null;let k=0,P=1e9;for(let X=0;X<8;X++)k+=ke[X],ke[X]>=2&&ke[X]<P&&(P=ke[X]);return P>=50?null:k/8}function Ke(S,k){S=Math.max(0,Math.min(U,S)),S!==f&&(S<f&&j-D<Dc&&(U=f-1,ne=j,D=-1e9,le("ceiling",U)),S>f&&(D=j),f=S,he=j+Ac,Y=0,Ce=0,Ve=0,E=0,be=0,R.steps++,le("level",S,k,"gpu",R.gpu,"med",R.med,"coarse",R.coarse),de(k))}function de(S=""){te!==f&&(te=f,R.level=f,R.ceil=U,s(xn[f],f,/^(emergency|sustained|pinned|start)/.test(S)))}function q(S){if(te<0&&de("start"),O||p!=null)return;if(j+=Math.min(S,100),Me>0){Me--,Ce=0,Ve=0,E=0,be=0,T=0,Y=0;return}if(S>Mc){ve=j,++T>=8&&f>0&&(T=0,Ke(f-1,"sustained stalls"));return}if(T=0,j-ve<Pc||(S=_e(S),S==null))return;if(Ce===go){let I=Q[Ve];I>gn&&E--,I>fi&&be--}else Ce++;if(Q[Ve]=S,Ve=(Ve+1)%go,S>gn&&E++,S>fi&&be++,Ce<go)return;Ae.set(Q),Ae.sort();let k=Ae[Math.floor(go*.9)],P=Ae[Math.floor(go*.1)];R.p90=+k.toFixed(1),R.med=+Ae[go>>1].toFixed(1),R.coarse=Oe;let X=C()&&P>25&&k-P<3;R.capped=X;let J=x(),W=J!=null&&isFinite(J);if(R.gpu=W?+J.toFixed(1):null,X&&!W&&f<=h-1){Y=0;return}if(be>go*.6&&f>0&&(!W||J>ui)){Ke(f-1,"emergency p90 "+k.toFixed(1));return}if(U<h&&j-ne>zc&&(U=h,R.ceil=U,le("ceiling lifted")),!(j<he||a())){if(W?J>ui:k>gn||E>go*.12){Ke(f-1,"p90 "+k.toFixed(1)+" misses "+E+" gpu "+R.gpu+" capped "+X);return}f<U&&(W?J<yc&&(X||E===0&&k<17.6):E===0&&k<17.6)&&!c()?Y?j-Y>Cc&&Ke(f+1,"headroom p90 "+k.toFixed(1)):Y=j:Y=0}}return{frame:q,LADDER:xn,get level(){return f},get ceil(){return U},get state(){return R},pin(S){S!=null&&(U=h,Ke(Math.max(0,Math.min(h,S)),"pinned"))},warm(){Me=Sc+1,Ce=0,Ve=0,E=0,be=0,T=0,Y=0},reset(){Ce=0,Ve=0,E=0,be=0,ve=j}}}var Lc=.14,kc=.175,bn=48/157.5,ia=[.04,.12,.32,.4],di=.3,Fo=1.12,mi=.03,vi=.4,Fc=.6,pi=-.02,Oc=[[-1,-.9],[-.3,-.1],[.43,.49]],gi=(e,t,r,s,a)=>xt(xt(xt(e.austin[t],e.space[t],r),e.marsOrbit[t],s),e.colony[t],a);function xu({THREE:e,host:t,section:r,scenes:s,sol:a,quality:c,files:C}){let x=c==="high",L=new URLSearchParams(location.search).get("touch"),v=!x&&(L?L==="1":matchMedia("(pointer: coarse)").matches),N=[.75,1,1.25,1.5,1.75,2],O=Math.min(x?1.5:v?2:1,cs),p=new e.WebGLRenderer({antialias:!1,powerPreference:"high-performance"});p.setPixelRatio(Math.min(devicePixelRatio,O));let h=Math.max(1,t.clientWidth),f=Math.max(1,t.clientHeight);p.setSize(h,f,!1),p.toneMapping=e.ACESFilmicToneMapping,p.toneMappingExposure=1.05,p.shadowMap.enabled=!0,p.shadowMap.type=e.PCFSoftShadowMap;let U=ss&&p.extensions.has("KHR_parallel_shader_compile"),j=U?0:is,ve=!U&&ls?ks(e):null;p.shadowMap.autoUpdate=!1;let he=p.domElement;Object.assign(he.style,{position:"absolute",inset:"0",width:"100%",height:"100%",display:"block"}),t.insertBefore(he,t.firstChild);let Y=new e.Scene;Y.background=new e.Color(65795);let D=new e.PerspectiveCamera(42,h/f,.1,9e3),ne=Ls({THREE:e,renderer:p,scene:Y,cam:D,low:!x}),{bloom:te}=ne,Q=JSON.parse(JSON.stringify(pn)),Ae=!1,Ce=()=>{let o=Lt==="colony"&&g.api&&g.api.rockets;return o?o.launch.exp:0},Ve=()=>{let o=g.api.cranes;for(let n=0;n<o.length;n++)if(o[n].g.visible)return!0;return!1};function E(){let o=Q.grade,n=Q.lens,i=Q.beats,l=Oc,y=ne.look,z=ne.grade;if(y&&(y.bloom=n.bloomStrength,y.threshold=n.bloomThreshold,y.vignette=n.vignette,y.grain=n.grain),!z)return;let re=pt(Je,l[0][0],l[0][1]),Re=pt(Je,l[1][0],l[1][1]),Fe=pt(Je,l[2][0],l[2][1]),et=o.warmth+gi(i,"warmth",re,Re,Fe),it=o.tint;if(z.expK=2**(o.exposure+gi(i,"exposure",re,Re,Fe)-.55*Ce()),et===0&&it===0)z.wr=z.wg=z.wb=1;else{let dt=2**(.25*et),lt=2**(-.2*it),mt=2**(-.25*et),Ne=1/(.2126*dt+.7152*lt+.0722*mt);z.wr=dt*Ne,z.wg=lt*Ne,z.wb=mt*Ne}z.contrast=o.contrast,z.saturation=o.saturation,z.lift=o.lift,z.gamma=o.gamma,z.gain=o.gain}let be=!0,T=1,Me=(()=>{let o=p.getContext(),n=o&&o.createQuery&&o.getExtension("EXT_disjoint_timer_query_webgl2"),i=new Float32Array(30),l=new Float32Array(30),y=[],z=[],re=0,Re=0,Fe=null,et=null,it=!n,dt=()=>{re=0,Re=0,et=null},lt=Ne=>{try{o.deleteQuery(Ne)}catch{}};function mt(){if(!it)try{for(;y.length&&o.getQueryParameter(y[0],o.QUERY_RESULT_AVAILABLE);){let Ne=y.shift();if(o.getParameter(n.GPU_DISJOINT_EXT)){lt(Ne);for(let yt of y)lt(yt);y.length=0,dt();break}let Ee=o.getQueryParameter(Ne,o.QUERY_RESULT)/1e6;z.push(Ne),Ee>=0&&Ee<1e3&&(i[Re]=Ee,Re=(Re+1)%30,re<30&&re++,et=null)}}catch{it=!0,dt()}}return{poll:mt,begin(){if(!(it||Fe||y.length>=4))try{let Ne=z.pop()||o.createQuery();o.beginQuery(n.TIME_ELAPSED_EXT,Ne),Fe=Ne}catch{it=!0}},end(){if(Fe){try{o.endQuery(n.TIME_ELAPSED_EXT),y.push(Fe)}catch{it=!0}Fe=null}},get p90(){return it||re<20?null:(et==null&&(l.set(i),et=l.subarray(0,re).sort()[Math.floor(re*.9)]),et)},reset(){dt()},dispose(){for(let Ne of[...y,...z,Fe])Ne&&lt(Ne);y.length=z.length=0,Fe=null,it=!0}}})(),R=hi({high:x,top:v?N.length-1:null,start:Qr&&x?3:null,hold:()=>Je>$t&&Je<.52,holdUp:()=>No,capOK:()=>!Qr,gpu:()=>Me.p90,apply:(o,n,i)=>{be=o.trails,Va=o.every,T=o.keep;let l=g.api&&g.api.rockets;l&&l.setKeep&&l.setKeep(T),ke=null;let y=Math.min(devicePixelRatio||1,O,v?N[n]:o.pr),z=Math.min(x?o.post:Math.min(o.post,1),Zr??3),re=x?o.shadow:Math.min(o.shadow,2048);if((p.getPixelRatio()!==y||ne.getQuality()!==z||I.shadow.mapSize.x!==re)&&!i&&!Oe()){ke={q:o,lv:n},Qe=performance.now(),pe=0;return}le(o,n,y,z,re)}});function le(o,n,i,l,y){p.getPixelRatio()!==i&&(p.setPixelRatio(i),ne.setSize(h,f),ne.resetMotion()),ne.setQuality(l),ne.setDofHalf(x&&n<5),Me.reset();let z=I.shadow;z.mapSize.x!==y&&(z.mapSize.set(y,y/2),z.map&&(z.map.dispose(),z.map=null),Bo=!0)}let ke=null,Qe=0,pe=0,Ue=-1,De=0,Oe=()=>performance.now()-De>300||Je>$t&&Je<.52;function _e(o){pe=o>.04?pe+o*1e3:0;let n=performance.now();if(Oe()||pe>=1e3||n-Qe>3e3){let i=ke;ke=null,le(i.q,i.lv,Math.min(devicePixelRatio||1,O,v?N[i.lv]:i.q.pr),Math.min(x?i.q.post:Math.min(i.q.post,1),Zr??3),x?i.q.shadow:Math.min(i.q.shadow,2048))}}(te.separableBlurMaterials||[]).forEach(o=>{let n=o.uniforms.gaussianCoefficients?.value;if(!n)return;let i=n.length,l=i/2.6;for(let y=0;y<i;y++)n[y]=.39894*Math.exp(-.5*y*y/(l*l))/l});let Ke=oi({THREE:e}),{toSun:de,EARTH:q,MARS:S,C0:k,L0:P}=Ke,X=Ns({THREE:e,scene:Y,renderer:p,toSun:de,EARTH:q,MOON:Ke.moonAt(-1,new e.Vector3),MARS:S,files:C.tex,nz:ve});X.moon.material.uniforms.uRelief.value=.35,X.mars.material.uniforms.uRelief.value=.4;let J=null,W=Fs({THREE:e,scene:Y,starsUrl:C.stars,milkyUrl:C.milky,milkyWayIntensity:.14}).then(o=>{J=o}).catch(()=>{}),I=new e.DirectionalLight(16773596,2.4);I.position.copy(de).multiplyScalar(100);let G=new e.AmbientLight(2240580,.35),w=new e.HemisphereLight(16763030,5909012,1.4);w.intensity=0,Y.add(I,I.target,G,w);let g=li({THREE:e,renderer:p,scene:Y,cam:D,planets:X,sunLight:I,ambient:G,hemi:w,files:C.jezero,HIGH:x,nz:ve,lateRockets:o=>jo("colony",()=>xa(o.group)),lodPath:()=>{let o=[];for(let n=0;n<=48;n++){let i=new e.Vector3,l=.6+(Fo-.6)*n/48;d.getPoint(K(l),i),Rt(l,i,!0),o.push(i.sub(V))}return o}}),_=g.group,V=new e.Vector3(po.x,po.y,po.z),$=o=>{let n=document.createElement("canvas");n.width=n.height=256;let i=n.getContext("2d"),l=i.createRadialGradient(128,128,0,128,128,128);return o.forEach(([y,z])=>l.addColorStop(y,z)),i.fillStyle=l,i.fillRect(0,0,256,256),new e.CanvasTexture(n)},ee=new e.Sprite(new e.SpriteMaterial({map:$([[0,"rgba(255,255,255,1)"],[.12,"rgba(255,236,200,0.9)"],[.35,"rgba(255,170,80,0.25)"],[1,"rgba(0,0,0,0)"]]),color:16777215,blending:e.AdditiveBlending,depthWrite:!1,transparent:!0,fog:!1}));Y.add(ee);let ge=new e.PointLight(0,0);ge.visible=!1,Y.add(ge);let Se=()=>ne.resetMotion(),xe=new e.Vector3(0,4e4,0),ze=Es({THREE:e,scene:Y,renderer:p,sunLight:I,hemi:w,ORIGIN:xe,earthU:X.earth.material.uniforms,ortho:C.ortho,nz:ve}),me=ti({THREE:e,parent:ze.group,high:x}),tt=.012,ut=10/6371e3,ot=e.MathUtils.degToRad(La.lat),bt=(La.lon+180)/360,Ot=new e.Vector3(-Math.cos(2*Math.PI*bt)*Math.cos(ot),Math.sin(ot),Math.sin(2*Math.PI*bt)*Math.cos(ot)),Dt=Math.atan2(Ot.z,Ot.x)-Math.atan2(k.z,k.x),Nt=Ot.clone().applyAxisAngle(new e.Vector3(0,1,0),Dt).multiplyScalar(10),Ut=Nt.clone().normalize(),Pt=Ke.spaceCam,se=Us({THREE:e,SITE_ROT:xr,AUS:Nt,U_PER_M:ut,C0:k,L0:P,spaceCam:Pt}),ce={pos:new e.Vector3,look:new e.Vector3,up:new e.Vector3},at=se.LAMH,rt=se.LAM1,nt={},He={pos:new e.Vector3,look:new e.Vector3,up:new e.Vector3},u=(o,n)=>{let i=Math.log(o),l=se.k.yA,y=se.k.yH;for(let z=0;z<50;z++){let re=(l+y)/2;se.at(re,He),He.lam<i?l=re:y=re}return se.at((l+y)/2,n)},A=[15,0,-135],M=(o,n,i)=>[A[0]+o*Math.sin(n*Math.PI/180),i,A[2]+o*Math.cos(n*Math.PI/180)],b=[[co,[2200,2600,900],[-3200,0,-200],50],[.52,[1400,1500,700],[-1400,0,-300],48],[.57,[750,700,550],[-250,0,-250],46],[.62,M(600,28,260),[15,30,-135],42],[.72,M(500,32,190),[15,34,-135],40],[.8,M(420,24,130),[10,38,-130],40],[.88,M(350,15,80),[-5,44,-125],42],[1,M(450,13,85),[-15,52,-118],45],[1.12,M(600,14,115),[-20,60,-115],50]].map(([o,n,i,l])=>({p:o,pos:new e.Vector3(...n).add(V),look:new e.Vector3(...i).add(V),fov:l})),d=new e.CatmullRomCurve3(b.map(o=>o.pos),!1,"centripetal"),F=new e.CatmullRomCurve3(b.map(o=>o.look),!1,"centripetal"),m=b.map(o=>o.p),K=sn(d,m,void 0,0),oe=sn(F,m,void 0,0),Z=yo(m,b.map(o=>o.fov),void 0,0),H=(()=>{let o=yo([.49,.62,.88,.9,1.12],[0,.1,.8,.83,1]);return n=>n<=.49?0:n>=1.12?1:Ft(o(n))})(),we=.83,st=new e.Vector3,Ie=new e.Vector3,Ge=new e.Vector3(oo.build[0],0,oo.build[1]).add(V),Pe=new e.Vector3;function je(o,n){let i=g.api&&g.api.rockets,l=i&&i.launch;if(l&&l.pos)return n.copy(l.pos);let y=Math.max(0,o-we),z=4800*y*y*(1+4*y),re=25e-5*z*z;return n.set(oo.build[0]-.952*re,26+z,oo.build[1]-.305*re).add(V)}let ae=o=>Math.asin(e.MathUtils.clamp(o.y/Math.max(1e-6,o.length()),-1,1)),Be=o=>Math.atan2(Math.sin(o),Math.cos(o));function qe(o,n,i,l){let y=Math.min(Math.max(o,co),Fo);d.getPoint(K(y),n),F.getPoint(oe(y),i);let z=dn(y,Z(y),D.aspect),re=pt(l,we+.002,we+.045);if(re>0){let Re=e.MathUtils.degToRad(z/2),Fe=st.copy(i).sub(n),et=Fe.length();je(l,Ie).sub(n);let it=ae(Fe),dt=ae(Ie),lt=ae(Pe.copy(Ge).sub(n)),mt=.3+1.1*pt(Vo,0,vi*.6),Ne=xt(it,Math.min(Math.max(it,dt-.5*Re),lt+mt*Re),re),Ee=Math.atan2(Fe.x,Fe.z),yt=Ee+Be(Math.atan2(Ie.x,Ie.z)-Ee)*.55*re;i.set(Math.cos(Ne)*Math.sin(yt),Math.sin(Ne),Math.cos(Ne)*Math.cos(yt)).multiplyScalar(et).add(n)}return z}let Ct=document.querySelector("[data-foot-canvas]")||document.querySelector("[data-foot]"),gt=[.86,Fo],Xt=[.98,Fo],Mo=[.86,.95],So=[1,Fo],B=.5,ie=-.3,fe=Ct?(()=>{let o=Jr(0,0),n=Jr(oo.build[0],oo.build[1]),i=Math.atan2(n[1]-o[1],n[0]-o[0])-Math.atan2(oo.build[1],oo.build[0]),l=Math.cos(i),y=Math.sin(i),z=-ps(o[0],o[1]),re=(dt,lt,mt,Ne)=>{let Ee=dt-o[0],yt=mt-o[1];return Ne.set(Ee*l+yt*y,lt+z,-Ee*y+yt*l).add(V)},Re=Rr(16,9),Fe={toCol:re,eye:re(...Re.eye,new e.Vector3),look:new e.Vector3,q:new e.Quaternion,c:0,e:1,ok:!1},et=Math.sin(Re.sunAz),it=-Math.cos(Re.sunAz);return Fe.sunAz=Math.atan2(-et*y+it*l,et*l+it*y),Fe.rE=Math.hypot(Fe.eye.x-V.x,Fe.eye.z-V.z),Fe.aE=Math.atan2(Fe.eye.z-V.z,Fe.eye.x-V.x),Fe})():null,Te=(o,n,i=!1)=>fe&&(i||fe.ok)?pa(o,n[0],n[1]):0,Le=new e.Matrix4,ft=new e.Vector3(0,1,0);function Bt(){if(!fe)return;let o=Ct.clientWidth,n=Ct.clientHeight;if(fe.ok=o>0&&n>0,!fe.ok)return;let i=Rr(o,n),l=Math.tan(i.vfov*Math.PI/360);fe.toCol(...i.look,fe.look),Le.lookAt(fe.eye,fe.look,ft),fe.q.setFromRotationMatrix(Le),fe.e=2*l*f/n,fe.c=l+fe.e/2}function Rt(o,n,i=!1){let l=Te(o,gt,i);if(l<=0)return n;let y=n.x-V.x,z=n.z-V.z,re=Math.atan2(z,y),Re=xt(Math.hypot(y,z),fe.rE,l),Fe=re+Be(fe.aE-re)*l;return n.set(V.x+Re*Math.cos(Fe),xt(n.y,fe.eye.y,Te(o,Xt,i)),V.z+Re*Math.sin(Fe))}let Gt=new e.Quaternion,wt=new e.Vector3;function Tt(o,n){let i=Te(o,Mo),l=Te(o,So);Rt(o,St),D.position.copy(St);let y=2*Math.tan(n*Math.PI/360),z=xt(xt(-mn(o,D.aspect)*y,0,i),fe.c,l),re=y**(1-l)*fe.e**l;je(ho,wt).sub(St);let Re=ae(wt)-Math.atan(z-re/2+B*re),Fe=Math.atan2(wt.x,wt.z);wt.set(Math.cos(Re)*Math.sin(Fe),Math.sin(Re),Math.cos(Re)*Math.cos(Fe)).add(St),Le.lookAt(St,wt,ft),Gt.setFromRotationMatrix(Le),D.quaternion.slerp(Gt,i).slerp(fe.q,l),Ye(z,re),va(e.MathUtils.clamp((St.y-po.y)*.08,.1,30),9e3)}function Ze(o){let n=Te(o,gt);if(n<=0)return;let i=g.sun,l=xt(Math.asin(e.MathUtils.clamp(i.y,-1,1)),ie,Te(o,So)),y=Math.atan2(i.z,i.x),z=y+Be(fe.sunAz-y)*n;i.set(Math.cos(l)*Math.cos(z),Math.sin(l),Math.cos(l)*Math.sin(z))}function Ye(o,n){let i=Math.abs(o)+n/2,l=2*i/n,y=h*l,z=f*l;D.fov=2*Math.atan(i)*180/Math.PI,D.setViewOffset(y,z,(y-h)/2,(i-o-n/2)*f/n,h,f),Go=!0}let Vt=new e.Vector3(-.78,.42,.46).normalize(),uo=new e.Vector3,ue=new e.Quaternion,ye=new e.Mesh(new e.PlaneGeometry(30,30),new e.ShaderMaterial({uniforms:{uR:{value:6},uL2:{value:new e.Vector2(Vt.x,Vt.y).normalize()},uI:{value:1.5}},vertexShader:"varying vec2 vQ; void main(){ vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform float uR, uI; uniform vec2 uL2; varying vec2 vQ;
    void main(){ float q = length(vQ), d = max(q / uR - 1., 0.); vec2 dir = vQ / max(q, 1e-4);
      float side = smoothstep(-0.6, 1., dot(dir, uL2));
      // a thin dusty atmosphere hugging the limb (Mars' dust haze tops out ~1% of its radius up), much stronger on the lit side:
      // a narrow warm rim, not a soft disc. The inner term sits over the geometric edge so the limb never reads as a cut-out
      float g = exp(-d * 120.) * 0.75 + exp(-d * 34.) * 0.16 + exp(-d * 9.) * 0.012;
      float edge = 1. - smoothstep(11., 15., max(abs(vQ.x), abs(vQ.y))); // fade before the plane's edge: its square never shows on black
      gl_FragColor = vec4(vec3(1.0, 0.56, 0.28) * g * side * side * uI * edge, 0.); }`,transparent:!0,depthWrite:!1,blending:e.CustomBlending,blendSrc:e.OneFactor,blendDst:e.OneFactor}));{let o=X.marsAtmo.material.uniforms;o.uBetaR.value.multiplyScalar(.25),o.uSunCol.value.set(1,.86,.66),o.uK.value=15}ye.position.copy(S),ye.renderOrder=3,ye.frustumCulled=!1,Y.add(ye);function We(o,n){Ke.marsQ(o,X.mars.quaternion),uo.copy(Vt).applyQuaternion(D.quaternion),X.marsAtmo.material.uniforms.uSun.value.copy(uo),ue.copy(X.mars.quaternion).invert(),X.mars.material.uniforms.uSun.value.copy(uo).applyQuaternion(ue);let i=D.position.distanceTo(Mt);ye.quaternion.copy(D.quaternion),ye.material.uniforms.uR.value=6/Math.sqrt(Math.max(.05,1-36/(i*i)))}let Xe={uPx:{value:1},uI:{value:0}},$e=new e.Points(new e.BufferGeometry().setAttribute("position",new e.BufferAttribute(new Float32Array(3),3)),new e.ShaderMaterial({uniforms:Xe,vertexShader:"uniform float uPx; void main(){ gl_PointSize = uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform float uI; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r2 = dot(q, q); if (r2 > 1.) discard;
      gl_FragColor = vec4(vec3(1.0, 0.52, 0.3) * (exp(-r2 * 10.) + exp(-r2 * 3.) * 0.1) * uI, 1.); }`,transparent:!0,depthWrite:!1,blending:e.AdditiveBlending}));$e.frustumCulled=!1,$e.renderOrder=1,Y.add($e);let Mt=S.clone(),vt=[X.mars,X.marsAtmo,ye];function Kt(o,n){let i=n?Ke.marsFar(o):1;Mt.copy(S).sub(D.position).multiplyScalar(i).add(D.position),X.mars.position.copy(Mt),X.marsAtmo.position.copy(Mt),X.marsAtmo.material.uniforms.uCenter.value.copy(Mt),ye.position.copy(Mt),$e.position.copy(Mt);let l=6/Mt.distanceTo(D.position)*f/2/Math.tan(D.fov*Math.PI/360),y=n?1-pt(l,1.2,4):0;for(let z of vt)z.visible=n&&l>.9;return $e.visible=y>.001,Xe.uI.value=5*y,Xe.uPx.value=9*p.getPixelRatio(),l}let eo=[X.earth,X.clouds,X.moon,X.mars,X.earthAtmo,X.marsAtmo,ye,$e],_t=[X.earth,X.clouds,X.moon,X.earthAtmo],ht=null,zt=o=>o.getBoundingClientRect();function fo(){h=Math.max(1,t.clientWidth),f=Math.max(1,t.clientHeight);let o=zt(r),n=f,i={};for(let Ne in s){if(!s[Ne])continue;let Ee=zt(s[Ne]),yt=s[Ne].firstElementChild,kt=yt?zt(yt):Ee;i[Ne]={top:Ee.top-o.top,h:Ee.height,tc:(kt.top+kt.bottom)/2-o.top}}let l=(Ne,Ee=0)=>i[Ne].tc-n/2+Ee*n,y=(Ne,Ee)=>i[Ne].top+Ee*i[Ne].h-n/2,z=Math.max(1,o.height-n),re=h<768&&f>h?-.12:0,Re=1.9,Fe=(l("title",0)-l("earth",re))/n,et=Math.min(1,Fe/Re),it=et**.6,dt=Math.max(0,Math.min(Math.sqrt(et),(Fe-.5*it-.15*et)/.7)),lt=[[l("earth",re-.6),-1],[l("earth",re),-.9],[l("earth",re+.7*dt),-.64],[l("title",-.5*it),-.15],[l("title",0),0],[l("reind",0),.26],[y("colony",0),.62],[y("colony",1),.9],[z,Fo]];for(let Ne=1;Ne<lt.length;Ne++)lt[Ne][0]<=lt[Ne-1][0]+1&&(lt[Ne][0]=lt[Ne-1][0]+1);ht={vh:n,yEnd:z,S:sr(lt),sc:i};{let Ne=lt[0][0],Ee=z;for(let yt=0;yt<50;yt++){let kt=(Ne+Ee)/2;ht.S(kt)<pi?Ne=kt:Ee=kt}ht.ySol=(Ne+Ee)/2}Ke.layout({S:ht.S,yE:lt[0][0],y1:z,vh:n});let mt=[i.austin.top-n,l("austin",0),l("austin",.5),lt[0][0]];for(let Ne=mt.length-2;Ne>=0;Ne--)mt[Ne]>=mt[Ne+1]-1&&(mt[Ne]=mt[Ne+1]-Math.max(1,.25*n));se.layout({yA:mt[0],yT:mt[1],yX:mt[2],yE:mt[3],S:ht.S}),me.layout(u,h/f),bi(),wi(),xi(),Bt()}function xi(){let o=r.nextElementSibling;for(;o&&(o.offsetHeight===0||getComputedStyle(o).display==="none");)o=o.nextElementSibling;let n=l=>{let y=l&&getComputedStyle(l).backgroundColor.match(/[\d.]+/g);return y&&(y.length<4||+y[3]>.5)?y:null},i=null;for(let l=o,y=0;l&&!i&&y<3;l=l.firstElementChild,y++)i=n(l);for(let l=r.parentElement;l&&!i;l=l.parentElement)i=n(l);i=i||[0,0,0],xo.el=o,xo.col[0]=i[0]/255,xo.col[1]=i[1]/255,xo.col[2]=i[2]/255}let Zt=null,wn=()=>h<768?24:40;function bi(){Zt=null;let o=s.title,n=o&&o.querySelector('[data-split="left"]'),i=o&&o.querySelector('[data-split="right"]');if(!n||!i)return;let l=n.parentElement;n.style.transform=i.style.transform="";let y=zt(l),z=zt(n),re=zt(i),Re=Math.abs((z.top+z.bottom)/2-(re.top+re.bottom)/2)<z.height*.5,Fe=h>=768,et=(Fe?kc:Lc)*f;if(Re){let it=re.left-z.right,dt;if(Fe){dt=Math.max(.05*f,Math.min(et,it/2/(1+bn)));let lt=Math.max(0,it/2-dt*(1+bn));n.style.transform=`translate3d(${lt}px,0,0)`,i.style.transform=`translate3d(${-lt}px,0,0)`}else dt=Math.max(.05*f,Math.min(et,(it/2-wn())/1.08));Zt={Ls:n,Rs:i,h2:l,x:(z.right+re.left)/2-y.left,y:(z.top+z.bottom+re.top+re.bottom)/4-y.top,r:dt}}else{let it=Math.min(et,.4*h),dt=Fe?it*(1+bn):it*1.08+wn(),lt=re.top-z.bottom,mt=Fe?dt-lt/2:Math.max(0,dt-lt/2);n.style.transform=`translate3d(0,${-mt}px,0)`,i.style.transform=`translate3d(0,${mt}px,0)`,Zt={Ls:n,Rs:i,h2:l,x:((z.left+z.right)/2+(re.left+re.right)/2)/2-y.left,y:(z.bottom+re.top)/2-y.top,r:it}}}let no=null;function wi(){no=null;let o=s.reind&&s.reind.firstElementChild;if(!o)return;let n=document.createRange();n.selectNodeContents(o);let i=0;for(let re of n.getClientRects())re.width>1&&(i=Math.max(i,re.right));let l=zt(t),y=h-(i-l.left),z=Math.min(.21*f,.4*h);if(h>=768&&y>2.2*z){let re=Math.min(z,(y/2-24)/1.08);no={x:i-l.left+y/2,y:f/2,r:re}}else{let re=zt(o).height,Re=f<500?12:24,Fe=f/2-re/2-24-.04*f,et=Zt?Zt.r*(1+di*ia[1]):0,it=Math.max(.05*f,Math.min(z,.16*f,Fe/2.38),Math.min(et,(h>=768?.2:.16)*f));no={x:h/2,y:Math.max(1.12*it,Math.min(.3*f,f/2-re/2-Re-1.19*it)),r:it}}}let qt=0,yr=0,Je=-1,Oo=0,Lt="site",Qo="",Bc=!1,la=!0,Oa=!1,yi=!1,ca=0,Ba=0,ua=0,Mr=null,yn=0,Sr=0,Bo=!0,Ar=!1,Wt=!1,Vo=0,fa=0,ha=0,ho=0,Va=1,No=!1,da=null,Mi=3,Si=3,xo={k:0,col:[0,0,0],el:null},Cr=new e.Vector3,Dr=new e.Vector3,Mn=new e.Vector3,Na={x:0,y:0},mo={x:0,y:0},Ai=.05,zr=new URLSearchParams(location.search).get("touch"),Ua=matchMedia("(pointer: coarse)"),Pr={on:zr?zr==="1":Ua.matches},Uo=0,Sn=()=>{zr||(Pr.on=Ua.matches,Uo=0)};Ua.addEventListener?.("change",Sn);let An=o=>{Na.x=o.clientX/innerWidth-.5,Na.y=o.clientY/innerHeight-.5};addEventListener("mousemove",An,{passive:!0});let St=new e.Vector3,ao=new e.Vector3,so=new e.Vector3,Ci=new e.Vector3,Ia=new e.Vector3,ma=new e.Vector3(0,1,0),Io=new e.Vector3,Di=new e.Color(16773596),va=(o,n)=>{(D.near!==o||D.far!==n)&&(D.near=o,D.far=n,D.updateProjectionMatrix())},Ga={g:0,t:0},Zo={lam:0,t:0,sinE:1,proj:1,pr:1},Lr={t:0,intro:1,camPos:St,spin:0,hole:Ut},Ao={dt:0,t:0,focus:0,aperture:0,maxblur:0,ca:0},zi=new e.Vector3,Ta={k:0,mb:0};function kr(o){let n=I.shadow.camera;I.shadow.normalBias=o?.1:.35,o?(n.left=-160,n.right=160,n.top=80,n.bottom=-80,n.near=50,n.far=900,G.intensity=.03):(n.left=-390,n.right=390,n.near=60,n.far=1300,I.color.copy(Di)),n.updateProjectionMatrix()}let Go=!1,pa=(o,n,i)=>Jt(Ft((o-n)/(i-n)));function Pi(o,n){let i=o&&Zt?pa(Je,-.15,-.02)*(1-pa(Je,.04,.12)):0,l=o&&no?pa(Je,ia[0],ia[1])*(1-pa(Je,ia[2],ia[3])):0,y=()=>{n?(D.setViewOffset(h,f,0,n*f,h,f),Go=!0):Go&&(Go=!1,D.clearViewOffset())};if(i<=0&&l<=0)return y();let z=Math.tan(D.fov*Math.PI/360);D.updateMatrixWorld(),Io.copy(S).applyMatrix4(D.matrixWorldInverse);let re=Io.length();if(Io.z>-6.2||re<6.2)return y();let Re=Io.x/-Io.z/(z*D.aspect),Fe=Io.y/-Io.z/z,et=h/2+Re*h/2,it=f/2-Fe*f/2,dt=Math.tan(Math.asin(6.05/re))/z*f/2,lt=et,mt=it-n*f,Ne=1+di*Je;if(i>0&&l>0){let Ee=Math.min(1,i+l),yt=l/(i+l),kt=zt(Zt.h2),ro=zt(t);dt=xt(dt,xt(Zt.r,no.r,yt)*Ne,Ee),lt=xt(lt,xt(kt.left-ro.left+Zt.x,no.x,yt),Ee),mt=xt(mt,xt(f/2,no.y,yt),Ee)}else{if(h<992&&l>0&&Je>ia[2]){let Ee=no.r*Ne,yt=dt-Ee;dt=.5*(dt+Ee+Math.sqrt(yt*yt+.01*Ee*Ee*l))}if(i>0){let Ee=zt(Zt.h2),yt=zt(t);dt=xt(dt,Zt.r*Ne,i),lt=xt(lt,Ee.left-yt.left+Zt.x,i),mt=xt(mt,f/2,i)}l>0&&(dt=xt(dt,no.r*Ne,l),lt=xt(lt,no.x,l),mt=xt(mt,no.y,l))}{let Ee=Math.max(6.6/re,6.05/Math.sin(Math.atan(dt*2*z/f))/re);St.sub(S).multiplyScalar(Ee).add(S),D.position.sub(S).multiplyScalar(Ee).add(S),D.updateMatrixWorld()}D.setViewOffset(h,f,-(lt-et),-(mt-it),h,f),Go=!0}let bo={inCol:!1,cam:D,t:0,dt:0,alt:0,fog:Y.fog,e:0};function Li(o,n,i){let l=Ft((Je-$t)/(ka-$t));bo.inCol=o,bo.sunDir=g.sun,bo.night=g.night,bo.t=n,bo.dt=i,bo.e=l,bo.fog=Y.fog,bo.alt=o?D.position.y-po.y:D.position.distanceTo(S),X.entry(l,bo)}let Fr=[0,0],ga={entry:-1,gR:-1,plume:null};function ki(o){let n=o&&g.api&&g.api.rockets,i=n&&n.launch,l=o?ho:-1;ga.entry=Je>$t&&Je<ka?(Je-$t)/(ka-$t):-1,ga.gR=l,ga.plume=null,i&&i.base&&l>=.78&&(Ia.copy(i.base).project(D),Ia.z<1&&(Fr[0]=Ia.x*.5+.5,Fr[1]=Ia.y*.5+.5,ga.plume=Fr)),ne.lensFrame(ga);let y=i&&i.fx,z=ne.fx;y&&z&&(y.flash>z.flash&&(z.flash=y.flash),y.heat>z.heat&&(z.heat=y.heat),y.bloom>z.bloom&&(z.bloom=y.bloom))}let Cn="",Dn="",zn=a&&a.root&&+a.root.dataset.solFrom||1,Fi=a&&a.root&&+a.root.dataset.solTo||206;function Oi(){if(!a||!a.root)return;let o=pt(Je,.4,.43)*(1-pt(Je,.57,.61)),n=pt(qt,ht.yEnd,ht.yEnd+.25*ht.vh),i=pt(Je,pi,.06)*(1-o)*(1-n),l=i.toFixed(3);l!==Dn&&(Dn=l,a.root.style.opacity=l,a.root.style.visibility=i>.005?"":"hidden");let y=Ft((qt-ht.ySol)/Math.max(1,ht.yEnd-1-ht.ySol)),z=String(zn+Math.floor((Fi-zn)*y+1e-6)).padStart(4,"0");z!==Cn&&a.value&&(Cn=z,a.value.textContent=z)}let Pn=-1,Ln="",Or={p:0,beat:""},Bi=new CustomEvent("tf:film",{detail:Or}),kn=()=>Je<-.55?Oo<1?"austin":"earth":Je<.12?"mars-title":Je<.42?"reindustrialize":Je<.88?"colony":"launch";function Vi(o){ht||fo();let n=ua,i=-zt(r).top;if(la||Math.abs(i-qt)>2*ht.vh)qt=i,yr=0,Uo=0,la=!1,Se();else{let ct=qt;if(Pr.on){let At=2/Ai,jt=At*o,Yt=1/(1+jt+.48*jt*jt+.235*jt*jt*jt),io=qt-i,vo=(Uo+At*io)*o;Uo=(Uo-At*vo)*Yt,qt=i+(io+vo)*Yt,Math.abs(qt-i)<.5&&Math.abs(Uo)<20&&(qt=i,Uo=0)}else window.lenis?qt=i:qt+=(i-qt)*(1-Math.exp(-o/.05));yr=o>0?(qt-ct)/o:0}mo.x+=(Na.x-mo.x)*o*2,mo.y+=(Na.y-mo.y)*o*2,se.at(qt,ce),Oo=ce.s,Je=Math.min(Fo,Math.max(-1,ht.S(qt))),Oo<1&&(Je=-1);let l=Oo<1,y=ce.lam;Lt=l?ce.world:Je>=co?"colony":"space";{let ct=qt>=ht.yEnd-2,At=ct?mi:Vo>0?-2.5*mi:0;fa+=(At-fa)*(1-Math.exp(-o/Fc)),Vo=Math.min(vi,Math.max(0,Vo+fa*o)),Vo<=0&&fa<0&&(fa=0),ha=H(Je),ho=ha+Vo*pt(ha,.95,1)}xo.k=pt(qt-ht.yEnd,-.3*ht.vh,0),Oo>.6&&X.loadDeferred("moon"),Je>-.9&&X.loadDeferred("mars"),Je>On&&In(),Lt==="colony"?g.ensure():Je>On&&Gn();let z=Lt==="colony",re=Lt==="site",Re=l?0:pt(Je,-1,-.92),Fe=46,et=30;if(ma.set(0,1,0),re){let ct=ce.dist,At=1-ce.upk;so.copy(ce.pos),so.x+=mo.x*3*At,so.z+=mo.y*2*At,St.copy(so).add(xe),ao.copy(ce.look).add(xe),ma.copy(ce.up),Fe=ce.fov,et=ct,yn=ct,va(Math.max(.3,ct*.004),ct*8+3e3),Ga.g=ce.g,Ga.hour=ce.hour,Ga.t=n,Mr=ze.update(Ga);{let Yt=p.getPixelRatio();Zo.lam=y,Zo.t=n,Zo.sinE=Mr.sinE,Zo.pr=Yt,Zo.proj=f*Yt/(2*Math.tan(e.MathUtils.degToRad(Fe)/2)),me.update(Zo)}ze.follow(so,ct),Y.fog.near=1e8,Y.fog.far=1e9,w.intensity*=1-pt(y,Math.log(3e3),Math.log(6e4));let jt=Mr.night;ne.trails.enabled=x&&be&&jt>.02,ne.trails.amount=.65*jt}else if(Lt==="globe")St.copy(ce.pos),ao.copy(ce.look),Fe=ce.fov,et=ce.dist*ut,va(Math.min(.1,Math.max(5e-4,et*.04)),9e3);else if(z){Fe=qe(Je,St,ao,ho),St.x+=mo.x*8*Re,St.y-=mo.y*5*Re,et=St.distanceTo(ao);let ct=g.api&&g.api.rockets&&g.api.rockets.launch;if(ct&&ct.burn>.004){et=xt(et,St.distanceTo(ct.pos),pt(ho,we,we+.03));let At=ct.shake*St.distanceTo(ao)*.0022;if(At>1e-4){Cr.copy(ao).sub(St).normalize(),Dr.crossVectors(Cr,ma).normalize(),Mn.crossVectors(Dr,Cr);let jt=Math.sin(n*31)*.6+Math.sin(n*57+1.7)*.4,Yt=Math.sin(n*37+.6)*.6+Math.sin(n*71+2.9)*.4;ao.addScaledVector(Dr,jt*At).addScaledVector(Mn,Yt*At)}}va(e.MathUtils.clamp((St.y-po.y)*.08,.1,30),9e3)}else Fe=Pt(Je,St,ao,ma),Fe=dn(Je,Fe,D.aspect),et=xt(St.distanceTo(Nt),St.distanceTo(ao),pt(Je,-1,-.92)),va(.1,12e3);re||(ne.trails.enabled=!1);{let ct=l?pt(y,Math.log(450),Math.log(3600))*(1-pt(y,14,15.9)):0;ne.motion.shutter=.6+2.4*ct,ne.motion.maxLen=.035+.11*ct}if(ne.auto.enabled=!l,l?(p.toneMappingExposure=Is(fr(ce.hour,nt).sinE,y),ne.snapExposure()):(p.toneMappingExposure=1.05,ne.auto.min=.55),Lt!==Qo){ze.group.visible=re,_.visible=z;let ct=!re&&!z;eo.forEach(At=>At.visible=ct),ge.visible=ct,kr(re),ne.motion.cutDist=Lt==="site"||Lt==="globe"?1e12:400,ne.ao.enabled=re&&x,(Qo==="site"&&Lt==="globe"||Qo==="")&&ne.resetMotion(),Qo=Lt,Bo=!0,p.compile(Vr,D,Y)}if(Lt==="space"){let ct=Je>-.12;for(let At of _t)At.visible=!ct}let it=z?g.sun:de,dt=z&&g.api.build(ha,n,ho);if(z&&Ze(Je),z){let ct=g.api.rockets;ct&&ct.setKeep&&ct.keep!==T&&(ct.keep=T,ct.setKeep(T))}if(Lt!=="site"&&Lt!=="globe"&&Li(z,n,o),!z&&!re&&(Y.fog.near=1e8,Y.fog.far=1e9,I.intensity=2.4,G.intensity=.35,w.intensity=0),Sr++,re)(Bo||I.intensity>.01&&(yn<2500||Sr%10===0))&&(p.shadowMap.needsUpdate=!0,Bo=!1);else if(z){let ct=No?Math.max(Va,Si):Va,At=!dt&&Ve(),jt=At?Math.max(ct,Mi):ct;(Bo||(dt||At)&&Sr%jt===0||!No&&dt)&&(p.shadowMap.needsUpdate=!0,Bo=!1)}else I.target.position.set(0,0,0),I.position.copy(it).multiplyScalar(100);let lt=St.distanceTo(ao);l||(so.set(Math.sin(n*.21)*.6+Math.sin(n*.53+1.3)*.25,Math.sin(n*.17+2.1)*.5+Math.sin(n*.41)*.2,Math.sin(n*.13+4)*.4).multiplyScalar(lt*.002*Re),Lt==="space"&&(so.x+=mo.x*2.2*Re,so.y-=mo.y*1.4*Re,Ke.drift(Je,St,so)),St.add(so)),D.up.copy(ma),Math.abs(D.fov-Fe)>5e-4&&(D.fov=Fe,D.updateProjectionMatrix()),D.position.copy(St),D.lookAt(ao),z&&Te(Je,gt)>0?(Tt(Je,Fe),et=xt(et,St.distanceTo(je(ho,Ci)),Te(Je,gt))):Pi(Lt==="space",Lt==="globe"||Lt==="site"?0:mn(Je,D.aspect)),!re&&!z&&Kt(Je,Lt==="space"),Lr.t=n,Lr.spin=Dt-n*tt+(l?0:(Je+1)*.5),X.update(Lr),(Lt==="space"||Lt==="globe")&&Je<-.12&&X.moon.position.copy(Ke.moonAt(Je,zi)),Lt==="space"&&We(n,Je),X.mars.material.uniforms.uDomes.value=1-pt(St.distanceTo(S),14,30),J&&(J.update(St),J.group.visible=!z&&!re);let mt=Lt==="globe"?Ft((y-at)/(rt-at)):1;ee.visible=!re,ee.position.copy(St).addScaledVector(it,1600);let Ne=Math.max(0,so.copy(ao).sub(St).normalize().dot(it)),Ee=pt(mt,.55,1)*(.25+Ne*.9)*(z?.22*(1-pt(g.sun.y,.02,-.04)):0);ee.scale.setScalar(260*Ee+40),ee.material.opacity=Math.min(1,Ee*1.3),te.strength=.6+Ee*.3;{let ct=1-pt(et,2,4),At=l?0:pt(Je,-1,-.92),jt=z?1:pt(Je,$t,co),Yt=z?pt(ho,we-.01,we+.03):0,io=xt(xt(4e-4,.003+.017*ct,At),xt(.006,.0022,Yt),jt),vo=xt(xt(8e-4,.0018+.0032*ct,At),xt(.0042,.0024,Yt),jt);Ao.dt=o,Ao.t=n,Ao.focus=et,Ao.aperture=io/et,Ao.maxblur=x?vo:0,Ao.ca=.012,Ta.k=io,Ta.mb=vo}if(ki(z),re&&s.austin&&s.austin.firstElementChild){let ct=zt(s.austin.firstElementChild),At=zt(t),jt=ct.bottom>At.top&&ct.top<At.bottom;ne.scrim(((ct.left+ct.right)/2-At.left)/h,1-((ct.top+ct.bottom)/2-At.top)/f,.66*ct.width/h+.05,.8*ct.height/f+.07,jt?.45*(1-ce.upk):0)}else ne.scrim(.5,.5,1,1,0);E();let yt=z?Te(Je,gt):0;ne.edge(xo.k,da||xo.col,xt(Math.max(.3,160/f),Math.max(.15,120/f),yt),z?(da?.42:.3)*xo.k*pt(ho,we,we+.05)*(1-yt):0),ne.update(Ao),Oi(),ne.render();let kt=Ft(qt/ht.yEnd),ro=Math.round(kt*1e4),Eo=kn();(ro!==Pn||Eo!==Ln)&&(Pn=ro,Ln=Eo,Or.p=kt,Or.beat=Eo,window.dispatchEvent(Bi))}let To=window.requestIdleCallback?(o,n=700)=>requestIdleCallback(o,{timeout:n}):o=>setTimeout(o,120),Jo=300,Fn=!1,Br=400,On=.3,Ni=5e3,wo=-1e9,Ro=!1,Wa=null,ja=0,Bn=!1,Vn=()=>{wo=performance.now()},Nn=["wheel","touchstart","touchmove","keydown","scroll","pointerdown"];for(let o of Nn)addEventListener(o,Vn,{passive:!0,capture:!0});let Ui=document.readyState==="complete"?Promise.resolve():new Promise(o=>addEventListener("load",()=>o(),{once:!0})),Un=o=>Ar?!1:Bn?!0:Xa()?(ja||(ja=o),Bn=o-ja>Ni):(ja=0,!1),qa=(o=!1)=>new Promise(n=>{let i=0,l=0,y=!1,z=Fe=>{y||(y=!0,clearTimeout(i),l&&window.cancelIdleCallback&&cancelIdleCallback(l),Wa=null,n(Fe))};Wa=()=>z(!1);let re=()=>{if(l=0,y)return;let Fe=performance.now();if(Ro||Wt||Un(Fe))return z(!1);Fe-wo<Br?Re():z(!0)},Re=()=>{let Fe=performance.now();if(Ro||Wt||Un(Fe))return z(!1);let et=Fe-wo;if(et<Br){i=setTimeout(Re,Math.min(Br-et+8,250));return}if(o){_o().then(re);return}window.requestIdleCallback?l=requestIdleCallback(re,{timeout:200}):i=setTimeout(re,60)};Re()}),In=()=>{Ro||(Ro=!0,Wa&&Wa())};function Gn(){if(Fn||g.done)return;Fn=!0;let o=i=>{if(!Wt){if(i&&!i.didTimeout&&i.timeRemaining&&i.timeRemaining()<8)return To(o,Jo);g.step()?To(Jn,Jo):To(o,Jo)}};if(Wo)return To(o,Jo);(async()=>{await Ui;for(let i=1;!Wt&&!g.done;i++){if(await qa(),Wt)return;let l=performance.now(),y=p.info.programs.length,z=Ht?`start ${l.toFixed(0)} ms  canvas ${Xa()?"on":"off"} screen  scrolled-500ms ${l-wo<500?"yes":"no"}`:"";Ht&&Ya.push({label:"build",t:l,since:l-wo,idle:!Ro});let re=g.step();if(R.warm(),Ht){let Re=p.info.programs.slice(y).map(Fe=>`${Fe.name||Ka(Fe).type}`).join(", ");console.log(`[film warm] colony build chunk ${i} ${z}: ${(performance.now()-l).toFixed(0)} ms, +${p.info.programs.length-y} programs${Re?" ("+Re+")":""}`)}if(re)break;Ro&&await _o()}Wt||Jn()})()}function Ii(){Wt||(X.loadDeferred("mars"),g.loadMaps(),Gn(),x&&(Tn=ze.addShrouds({next:()=>new Promise(o=>To(o,Jo)),alive:()=>!Wt}).catch(o=>(console.warn("TerraFirma film: no shroud.",o),null))))}let Tn=null,Gi=new e.WebGLRenderTarget(4,4,{type:e.HalfFloatType}),Wn=o=>new Promise(n=>setTimeout(n,o)),Wo=U,Vr=new e.Object3D,xa=o=>{let n=o.parent,i=n?n.children.indexOf(o):-1;i>=0&&n.children.splice(i,1);try{return p.compileAsync(o,D,Y)}finally{i>=0&&n.children.splice(i,0,o)}},Ti=8,jn=0,_o=()=>new Promise(o=>{if(typeof MessageChannel!="function"||!document.hidden&&performance.now()-jn>50)return jn=performance.now(),setTimeout(o,0);let n=new MessageChannel;n.port1.onmessage=()=>{n.port1.close(),o()},n.port2.postMessage(0)}),Nr=o=>{let n=[];for(let i of o)i.traverse(l=>{l.material&&n.push(l)});return n},qn={value:4096},Xn=o=>o.replace(/for\s*\(\s*int\s+(\w+)\s*=\s*(-?\d+)\s*;\s*\1\s*(<=|<)\s*(\d+)\s*;/g,(n,i,l,y,z)=>+z-+l+(y==="<="?1:0)>=3?`for (int ${i} = ${l}; ${i} ${y} min(${z}, uLoopCap);`:n),Kn=new WeakSet;function Wi(o){if(!(!j||!o||Kn.has(o)||o.isRawShaderMaterial||!(o.isShaderMaterial||o.isMeshStandardMaterial)))if(Kn.add(o),o.onBeforeCompile===e.Material.prototype.onBeforeCompile){if(!o.isShaderMaterial)return;let n=Xn(o.fragmentShader);n!==o.fragmentShader&&(o.fragmentShader=`uniform int uLoopCap;
`+n,o.uniforms.uLoopCap=qn)}else{let n=o.onBeforeCompile,i=o.customProgramCacheKey();o.onBeforeCompile=(l,y)=>{n.call(o,l,y);let z=Xn(l.fragmentShader);z!==l.fragmentShader&&(l.fragmentShader=`uniform int uLoopCap;
`+z,l.uniforms.uLoopCap=qn)},o.customProgramCacheKey=()=>i+"|cap"}}let Ur=o=>{if(o.name)return o.name;for(let n=o.parent,i=0;n&&i<8;n=n.parent,i++)if(n.name)return n.name+">"+o.type;return o.type},Xa=()=>{let o=t.getBoundingClientRect();return o.bottom>0&&o.top<(innerHeight||1)},ji=/^(USE_|DOUBLE_SIDED|FLAT_SHADED|FLIP_SIDED|DEPTH_PACKING|TONE_MAPPING|ALPHATEST|ALPHAHASH|PREMULTIPLIED|OPAQUE|SHADOWMAP_TYPE_)/;function Ka(o,n){let i=p.getContext(),l=i.getShaderSource(o.fragmentShader)||"",y=i.getShaderSource(o.vertexShader)||"",z=[];for(let lt of(y+`
`+l).split(`
`)){let mt=/^#define ([A-Z][A-Z0-9_]*)\s*(\S*)\s*$/.exec(lt);if(mt&&ji.test(mt[1])){let Ne=mt[1].replace(/^USE_/,"").replace(/^SHADOWMAP_TYPE_/,"shadow:").toLowerCase();z.includes(Ne)||z.push(Ne)}}if(n&&n.defines)for(let lt in n.defines)z.push(lt+"="+n.defines[lt]);let re=lt=>+(lt.exec(l)||[0,0])[1],Re=re(/uniform DirectionalLight directionalLights\[ (\d+) \]/),Fe=re(/uniform PointLight pointLights\[ (\d+) \]/),et=re(/uniform HemisphereLight hemisphereLights\[ (\d+) \]/),it=re(/uniform sampler2D directionalShadowMap\[ (\d+) \]/);return Re&&z.push("dir"+Re),Fe&&z.push("pt"+Fe),et&&z.push("hemi"+et),it&&z.push("dirshadow"+it),{type:/#define SHADER_TYPE (\w+)/.exec(l)?.[1]||n&&n.type||"?",defs:z.join(" ").slice(0,110),lines:l.split(`
`).length,loops:(l.match(/\bfor\s*\(/g)||[]).length}}let Ya=Ht?[]:null;function Yn(o){let n=performance.now(),i=Xa(),l=n-wo<500;return console.log(`[film warm] ${o} start ${n.toFixed(0)} ms  canvas ${i?"on":"off"} screen  scrolled-500ms ${l?"yes":"no"}`),{label:o,slices:[],inScroll:0,onScr:0}}function qi(o){o.slices.sort((n,i)=>i.ms-n.ms);for(let n of o.slices.slice(0,6)){let i=n.items.reduce((z,re)=>re.ms>z.ms?re:z),l=i.p?Ka(i.p,i.m):null,y=i.m&&i.m.name||"-";console.log(`[film warm] ${o.label} slow ${n.ms.toFixed(0)} ms  ${y} (${l?l.type:i.m?i.m.type:"?"})${i.o&&!y.includes(Ur(i.o))?" obj="+Ur(i.o):""}${n.items.length>1?" +"+(n.items.length-1)+" leaves":""}${i.fresh?"":" (no new program)"}  ${l?l.defs+"  frag "+l.lines+" lines "+l.loops+" loops":""}`)}}async function Qa(o,n,i,l=Re=>p.compile(Re,D,Y),{idle:y=!1,quick:z=!1,info:re=Re=>({o:Re,m:Re.material})}={}){let Re=performance.now(),Fe=new Set,et=p.info.programs.length,it=0,dt=0,lt=0,mt=0,Ne=0;for(let yt of n){let kt=re(yt);for(let ro of Array.isArray(kt.m)?kt.m:kt.m?[kt.m]:[])ro.name||(ro.name=o+"."+(kt.o?Ur(kt.o):"fullscreen")),Wi(ro)}let Ee=Ht?Yn(o):null;for(;it<n.length&&!Wt;){let yt=!1;if(y&&(yt=await qa(z),Wt))break;let kt=performance.now(),ro=Ee&&{ms:0,items:[]};lt++,Ee&&(kt-wo<500&&mt++,Xa()&&Ne++,Ya.push({label:o,t:kt,since:kt-wo,idle:yt})),i(()=>{do{let ct=n[it++],At=Ee?performance.now():0,jt=Ee?p.info.programs.length:0,Yt=null;for(let io of l(ct)){let vo=p.properties.get(io).currentProgram;vo&&(vo.getUniforms(),Fe.add(vo.cacheKey),Ee&&!Yt&&p.info.programs.length>jt&&(Yt={p:vo,m:io}))}if(Ee){let io=re(ct);ro.items.push({o:io.o,m:Yt?Yt.m:io.m,p:Yt?Yt.p:null,fresh:!!Yt,ms:performance.now()-At})}}while(it<n.length&&performance.now()-kt<Ti)});let Eo=performance.now()-kt;dt=Math.max(dt,Eo),R.warm(),Ee&&(ro.ms=Eo,Ee.slices.push(ro)),it<n.length&&!yt&&await _o()}Ht&&(console.log(`[film warm] ${o}: ${Fe.size} programs (${p.info.programs.length-et} compiled new), ${n.length} leaves, ${(performance.now()-Re).toFixed(0)} ms, longest slice ${dt.toFixed(0)} ms, ${lt} slices, ${mt} started within 500 ms of input, ${Ne} with the canvas in view${y?", idle-gated":""}`),qi(Ee))}let ba=()=>[...eo,ee,...J?[J.group]:[],...X.entryRoots()];function jo(o,n){let i=[ze.group,_,ge,...ba()],l=i.map(z=>z.visible),y=p.getRenderTarget();ze.group.visible=o==="site",_.visible=o==="colony",ge.visible=o==="space";for(let z of ba())z.visible=o==="space";p.setRenderTarget(Gi);try{return n()}finally{i.forEach((z,re)=>z.visible=l[re]),p.setRenderTarget(y),p.compile(Vr,D,Y)}}function Ir(o){let n=[],i=Qo;jo(o,()=>{o==="colony"&&g.api.build(0,0);for(let l of o==="site"?[ze.group]:o==="colony"?[_,...X.entryRoots()]:ba())l.traverse(y=>{n.push([y,y.visible,y.frustumCulled]),y.visible=!0,y.frustumCulled=!1});try{kr(o==="site"),p.compile(Vr,D,Y),p.shadowMap.needsUpdate=o!=="space",p.render(Y,D)}finally{for(let[l,y,z]of n)l.visible=y,l.frustumCulled=z}}),i&&kr(i==="site"),Bo=!0}async function Xi(){let o=p.render,n=new Map;p.render=i=>{let l=i.material,y=p.getRenderTarget(),z=l&&l.uuid+(y?"r":"s");l&&!n.has(z)&&n.set(z,{obj:i,m:l,rt:y})};try{ne.warm({fx:x})}finally{p.render=o}await Qa("post",[...n.values()],i=>{let l=p.getRenderTarget();try{i()}finally{p.setRenderTarget(l)}},i=>{let l=i.obj.material;i.obj.material=i.m,p.setRenderTarget(i.rt);try{return p.compile(i.obj,D)}finally{i.obj.material=l}},{idle:!0,quick:!0,info:i=>({o:null,m:i.m})})}let Za=(o,n)=>{let i=performance.now(),l=p.info.programs.length,y=Ht?Yn(o):null;if(n(),R.warm(),Ht){console.log(`[film warm] ${o}: ${(performance.now()-i).toFixed(0)} ms, +${p.info.programs.length-l} programs`);for(let z of p.info.programs.slice(l)){let re=Ka(z);console.log(`[film warm] ${o} new  ${z.name||"-"} (${re.type})  ${re.defs}  frag ${re.lines} lines ${re.loops} loops`)}}};async function Gr(o){if(Wo)return;let n=await qa(!0);if(Ht){let i=performance.now();Ya.push({label:o,t:i,since:i-wo,idle:n})}}function Qn(o){let n=p.info.programs.map(l=>{let y=Ka(l);return{n:l.name||"-",...y}}),i=(l,y)=>`#${y+1} ${l.n} (${l.type}) ${l.defs}  frag ${l.lines} lines ${l.loops} loops`;console.log(`[film warm] top 5 of ${n.length} programs by frag lines (${o}): `+[...n].sort((l,y)=>y.lines-l.lines).slice(0,5).map(i).join(" | ")),console.log(`[film warm] top 5 of ${n.length} programs by loops (${o}): `+[...n].sort((l,y)=>y.loops-l.loops||y.lines-l.lines).slice(0,5).map(i).join(" | "))}async function Ki(){if(await W,Wo){let o=[];jo("site",()=>o.push(xa(ze.group))),jo("space",()=>{for(let n of ba())o.push(xa(n))}),await Promise.race([Promise.all(o),Wn(1500)])}else if(await Qa("site",Nr([ze.group]),o=>jo("site",o),void 0,{idle:!0,quick:!0}),await Qa("space",Nr(ba()),o=>jo("space",o),void 0,{idle:!0,quick:!0}),Wt)return;await Gr("throwaway site"),!Wt&&(Za("throwaway site",()=>Ir("site")),Wo||await _o(),await Gr("throwaway space"),!Wt&&(Za("throwaway space",()=>Ir("space")),!(!Wo&&(await _o(),await Xi(),await _o(),Wt))&&(await Gr("post.warm"),!Wt&&(Za("post.warm",()=>ne.warm({fx:x})),Ht&&Qn("ready")))))}let Zn=!1;async function Jn(){if(Wt)return;let o=n=>jo("colony",()=>{g.api.build(0,0);let i=[];for(let l of[_,...X.entryRoots()])l.traverse(y=>{i.push([y,y.visible]),y.visible=!0});try{return n()}finally{for(let[l,y]of i)l.visible=y}});if(Wo){let n;o(()=>{n=Promise.all([xa(_),...X.entryRoots().map(xa)])}),await Promise.race([n,Wn(1500)])}else await Qa("colony",Nr([_,...X.entryRoots()]),o,void 0,{idle:!0});await new Promise(n=>To(n,Jo)),!Wo&&!Wt&&await qa(),!Wt&&Qo!=="colony"&&Za("throwaway colony",()=>Ir("colony")),Zn=!0,Ht&&Qn("colony warmed")}let Yi=Promise.all([X.ready,ze.ready,W]).then(()=>Ki()).then(()=>{Ar=!0,To(Ii)}),Ho=null;function Rn(){h=Math.max(1,t.clientWidth),f=Math.max(1,t.clientHeight),p.setSize(h,f,!1),ne.setSize(h,f),D.aspect=h/f,D.updateProjectionMatrix(),ht=null,Go&&(Go=!1,D.clearViewOffset()),R.reset()}Ho=new ResizeObserver(()=>{Rn()}),Ho.observe(t),Ho.observe(r),Ct&&Ho.observe(Ct),document.fonts?.ready.then(()=>{ht=null});let Tr=()=>{ht=null};addEventListener("load",Tr);let _n=new URLSearchParams(location.search),Hn=_n.get("fps"),En=Hn==null?-1:Math.max(0,+Hn||0),Wr=Math.max(0,+_n.get("idle")||0),$n=new Float32Array(31),es=new Float32Array(31),Ja=0,jr=0,Qi=0,qr=0,Co=0,ts=-1,Xr=0,Kr=0;function os(o,n){o>0&&o<.1&&($n[Qi++%31]=o,++qr>=30&&qr%15===0&&(es.set($n),Co=es.sort()[15]));let i=scrollY;i!==ts&&(ts=i,Xr=n);let l=Wr&&n-Xr>400?Wr:0,y=En>=0?En:Co>0&&1/Co>=110?1/(2*Co):0;return l&&(!y||l<y)&&(y=l),y&&Co>0?Math.max(1,Math.round(1/(Co*y))):1}function as(o){if(!(!Oa||!Ar||Wt)){o=Math.max(0,o||0);{let n=scrollY;n!==Ue&&(Ue=n,De=performance.now())}if(!No&&!la){let n=performance.now(),i=os(o,n);if(Ja+=o,jr++,++Kr<i)return;Kr=0,o=Ja,Ja=0,jr=0,Ae||(ua+=Math.min(o,1/15)),Wr&&n-Xr>400||R.frame(o*1e3)}else Ja=0,jr=0,Kr=0,Ae||(ua+=Math.min(o,1/15)),R.frame(o*1e3/(No?2:1));ke&&_e(o),Me.poll(),Me.begin();try{Vi(Math.min(.05,o))}finally{Me.end()}}}let Yr=null,rs=o=>{if(ca=requestAnimationFrame(rs),Yr){Yr();return}let n=Ba?(o-Ba)/1e3:1/60;Ba=o,as(n)};return{ready:Yi,canvas:he,renderer:p,post:ne,scene:Y,cam:D,aircraft:me,flight:Ke,perf:R,get warmed(){return Zn},get warmSlices(){return Ya},get shrouds(){return Tn},start(o=!1,n=null){Oa||(Oa=!0,yi=o,Yr=n,la=!0,Ba=0,o||(ca=requestAnimationFrame(rs)))},stop(){Oa=!1,ca&&(cancelAnimationFrame(ca),ca=0)},step:as,resize:Rn,relayout:Tr,setOverlap(o){No=!!o},setSeam(o){da=o&&o.length>=3?o:null},snap(){la=!0},get pace(){return{hz:Co?+(1/Co).toFixed(1):0,every:Math.max(1,qr<30?1:os(0,performance.now()))}},tune:Q,look:pn,get freeze(){return Ae},set freeze(o){Ae=!!o},yOfClock(o){ht||fo();let n=se.k;return o<=-1?xt(n.yA,n.yE,Ft(o+2)):this.yOf(Math.min(o,Fo))},setClock(o){ua=o},yOf(o){ht||fo();let n=0,i=ht.yEnd;for(let l=0;l<50;l++){let y=(n+i)/2;ht.S(y)<o?n=y:i=y}return(n+i)/2},get state(){return{y:qt,v:yr,t:ua,s:Oo,S:Je,mode:Lt,beat:kn(),colonyDone:g.done,programs:p.info.programs.length,layout:ht&&{yEnd:ht.yEnd,vh:ht.vh},touch:Pr.on,yT:ht?-zt(r).top:0,dof:{k:Ta.k,maxblur:Ta.mb,focus:Ao.focus},g:+ha.toFixed(4),gL:+ho.toFixed(4),over:+Vo.toFixed(4),edge:+xo.k.toFixed(3),end:+Te(Je,gt).toFixed(4),overlap:No,seam:da&&da.map(o=>+o.toFixed(3)),perf:{level:R.level,ceil:R.ceil,p90:R.state.p90,gpu:R.state.gpu,capped:R.state.capped,steps:R.state.steps,pr:p.getPixelRatio(),post:ne.getQuality(),shadow:I.shadow.mapSize.x,every:Va,keep:T},mars:{star:$e.visible?+Xe.uI.value.toFixed(3):0,disc:X.mars.visible},site:Oo<1?{hour:+ce.hour.toFixed(2),g:+ce.g.toFixed(3),dist:Math.round(ce.dist),world:ce.world,exp:+p.toneMappingExposure.toFixed(3)}:null}},dispose(){Wt=!0,this.stop(),Ho&&Ho.disconnect(),removeEventListener("mousemove",An),Ua.removeEventListener?.("change",Sn),removeEventListener("load",Tr);for(let o of Nn)removeEventListener(o,Vn,{capture:!0});In();for(let o of["Ls","Rs"])Zt&&Zt[o]&&(Zt[o].style.transform="");me.dispose(),Y.traverse(o=>{o.geometry&&o.geometry.dispose()}),Me.dispose(),p.dispose(),he.remove()}}}export{xu as createFilm};
