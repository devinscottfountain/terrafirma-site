import{a as gs,b as xs,c as ws,e as bs}from"./chunk-QFJDWQMK.js";import{a as Er}from"./chunk-76JC7EWI.js";import{a as Do}from"./chunk-4CI7YULG.js";import{a as $r}from"./chunk-JBFL6SLS.js";import"./chunk-4C5RVMER.js";import{a as vs,b as ps}from"./chunk-UHDMM4V2.js";import{a as _r,b as ls,c as Ht,d as cs,e as us,f as fs,g as ya,h as hs,i as ds,k as Hr,l as ms}from"./chunk-O7DZNIV5.js";import"./chunk-FCTCDFK5.js";import{m as ys}from"./chunk-IPFIGNCI.js";import"./chunk-VC46IEJQ.js";import{Clock as sl,HalfFloatType as il,NoBlending as ll,Vector2 as As,WebGLRenderTarget as cl}from"three";var Ha={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};import{ShaderMaterial as Ss,UniformsUtils as nl}from"three";import{BufferGeometry as el,Float32BufferAttribute as Ms,OrthographicCamera as tl,Mesh as ol}from"three";var Qt=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},al=new tl(-1,1,1,-1,0,1),en=class extends el{constructor(){super(),this.setAttribute("position",new Ms([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Ms([0,2,0,0,2,0],2))}},rl=new en,Et=class{constructor(t){this._mesh=new ol(rl,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,al)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var $o=class extends Qt{constructor(t,r){super(),this.textureID=r!==void 0?r:"tDiffuse",t instanceof Ss?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=nl.clone(t.uniforms),this.material=new Ss({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new Et(this.material)}render(t,r,s){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=s.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(r),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var Ma=class extends Qt{constructor(t,r){super(),this.scene=t,this.camera=r,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,r,s){let a=t.getContext(),c=t.state;c.buffers.color.setMask(!1),c.buffers.depth.setMask(!1),c.buffers.color.setLocked(!0),c.buffers.depth.setLocked(!0);let z,g;this.inverse?(z=0,g=1):(z=1,g=0),c.buffers.stencil.setTest(!0),c.buffers.stencil.setOp(a.REPLACE,a.REPLACE,a.REPLACE),c.buffers.stencil.setFunc(a.ALWAYS,z,4294967295),c.buffers.stencil.setClear(g),c.buffers.stencil.setLocked(!0),t.setRenderTarget(s),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(r),this.clear&&t.clear(),t.render(this.scene,this.camera),c.buffers.color.setLocked(!1),c.buffers.depth.setLocked(!1),c.buffers.color.setMask(!0),c.buffers.depth.setMask(!0),c.buffers.stencil.setLocked(!1),c.buffers.stencil.setFunc(a.EQUAL,1,4294967295),c.buffers.stencil.setOp(a.KEEP,a.KEEP,a.KEEP),c.buffers.stencil.setLocked(!0)}},Ea=class extends Qt{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var $a=class{constructor(t,r){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),r===void 0){let s=t.getSize(new As);this._width=s.width,this._height=s.height,r=new cl(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:il}),r.texture.name="EffectComposer.rt1"}else this._width=r.width,this._height=r.height;this.renderTarget1=r,this.renderTarget2=r.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new $o(Ha),this.copyPass.material.blending=ll,this.clock=new sl}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,r){this.passes.splice(r,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let r=this.passes.indexOf(t);r!==-1&&this.passes.splice(r,1)}isLastEnabledPass(t){for(let r=t+1;r<this.passes.length;r++)if(this.passes[r].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());let r=this.renderer.getRenderTarget(),s=!1;for(let a=0,c=this.passes.length;a<c;a++){let z=this.passes[a];if(z.enabled!==!1){if(z.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(a),z.render(this.renderer,this.writeBuffer,this.readBuffer,t,s),z.needsSwap){if(s){let g=this.renderer.getContext(),F=this.renderer.state.buffers.stencil;F.setFunc(g.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),F.setFunc(g.EQUAL,1,4294967295)}this.swapBuffers()}Ma!==void 0&&(z instanceof Ma?s=!0:z instanceof Ea&&(s=!1))}}this.renderer.setRenderTarget(r)}reset(t){if(t===void 0){let r=this.renderer.getSize(new As);this._pixelRatio=this.renderer.getPixelRatio(),this._width=r.width,this._height=r.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,r){this._width=t,this._height=r;let s=this._width*this._pixelRatio,a=this._height*this._pixelRatio;this.renderTarget1.setSize(s,a),this.renderTarget2.setSize(s,a);for(let c=0;c<this.passes.length;c++)this.passes[c].setSize(s,a)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};import{AdditiveBlending as fl,Color as Ds,HalfFloatType as tn,MeshBasicMaterial as hl,ShaderMaterial as er,UniformsUtils as zs,Vector2 as zo,Vector3 as Sa,WebGLRenderTarget as on}from"three";import{Color as ul}from"three";var Cs={name:"LuminosityHighPassShader",shaderID:"luminosityHighPass",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new ul(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var ea=class e extends Qt{constructor(t,r,s,a){super(),this.strength=r!==void 0?r:1,this.radius=s,this.threshold=a,this.resolution=t!==void 0?new zo(t.x,t.y):new zo(256,256),this.clearColor=new Ds(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let c=Math.round(this.resolution.x/2),z=Math.round(this.resolution.y/2);this.renderTargetBright=new on(c,z,{type:tn}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let B=0;B<this.nMips;B++){let v=new on(c,z,{type:tn});v.texture.name="UnrealBloomPass.h"+B,v.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(v);let h=new on(c,z,{type:tn});h.texture.name="UnrealBloomPass.v"+B,h.texture.generateMipmaps=!1,this.renderTargetsVertical.push(h),c=Math.round(c/2),z=Math.round(z/2)}let g=Cs;this.highPassUniforms=zs.clone(g.uniforms),this.highPassUniforms.luminosityThreshold.value=a,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new er({uniforms:this.highPassUniforms,vertexShader:g.vertexShader,fragmentShader:g.fragmentShader}),this.separableBlurMaterials=[];let F=[3,5,7,9,11];c=Math.round(this.resolution.x/2),z=Math.round(this.resolution.y/2);for(let B=0;B<this.nMips;B++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(F[B])),this.separableBlurMaterials[B].uniforms.invSize.value=new zo(1/c,1/z),c=Math.round(c/2),z=Math.round(z/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=r,this.compositeMaterial.uniforms.bloomRadius.value=.1;let p=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=p,this.bloomTintColors=[new Sa(1,1,1),new Sa(1,1,1),new Sa(1,1,1),new Sa(1,1,1),new Sa(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;let V=Ha;this.copyUniforms=zs.clone(V.uniforms),this.blendMaterial=new er({uniforms:this.copyUniforms,vertexShader:V.vertexShader,fragmentShader:V.fragmentShader,blending:fl,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new Ds,this.oldClearAlpha=1,this.basic=new hl,this.fsQuad=new Et(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,r){let s=Math.round(t/2),a=Math.round(r/2);this.renderTargetBright.setSize(s,a);for(let c=0;c<this.nMips;c++)this.renderTargetsHorizontal[c].setSize(s,a),this.renderTargetsVertical[c].setSize(s,a),this.separableBlurMaterials[c].uniforms.invSize.value=new zo(1/s,1/a),s=Math.round(s/2),a=Math.round(a/2)}render(t,r,s,a,c){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();let z=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),c&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=s.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=s.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let g=this.renderTargetBright;for(let F=0;F<this.nMips;F++)this.fsQuad.material=this.separableBlurMaterials[F],this.separableBlurMaterials[F].uniforms.colorTexture.value=g.texture,this.separableBlurMaterials[F].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[F]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[F].uniforms.colorTexture.value=this.renderTargetsHorizontal[F].texture,this.separableBlurMaterials[F].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[F]),t.clear(),this.fsQuad.render(t),g=this.renderTargetsVertical[F];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,c&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(s),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=z}getSeperableBlurMaterial(t){let r=[];for(let s=0;s<t;s++)r.push(.39894*Math.exp(-.5*s*s/(t*t))/t);return new er({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new zo(.5,.5)},direction:{value:new zo(.5,.5)},gaussianCoefficients:{value:r}},vertexShader:`varying vec2 vUv;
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
				}`})}getCompositeMaterial(t){return new er({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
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
				}`})}};ea.BlurDirectionX=new zo(1,0);ea.BlurDirectionY=new zo(0,1);import{Color as dl,HalfFloatType as ml,MeshDepthMaterial as vl,NearestFilter as Ps,NoBlending as pl,RGBADepthPacking as gl,ShaderMaterial as xl,UniformsUtils as wl,WebGLRenderTarget as bl}from"three";var tr={name:"BokehShader",defines:{DEPTH_PACKING:1,PERSPECTIVE_CAMERA:1},uniforms:{tColor:{value:null},tDepth:{value:null},focus:{value:1},aspect:{value:1},aperture:{value:.025},maxblur:{value:.01},nearClip:{value:1},farClip:{value:1e3}},vertexShader:`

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

		}`};var or=class extends Qt{constructor(t,r,s){super(),this.scene=t,this.camera=r;let a=s.focus!==void 0?s.focus:1,c=s.aperture!==void 0?s.aperture:.025,z=s.maxblur!==void 0?s.maxblur:1;this.renderTargetDepth=new bl(1,1,{minFilter:Ps,magFilter:Ps,type:ml}),this.renderTargetDepth.texture.name="BokehPass.depth",this.materialDepth=new vl,this.materialDepth.depthPacking=gl,this.materialDepth.blending=pl;let g=tr,F=wl.clone(g.uniforms);F.tDepth.value=this.renderTargetDepth.texture,F.focus.value=a,F.aspect.value=r.aspect,F.aperture.value=c,F.maxblur.value=z,F.nearClip.value=r.near,F.farClip.value=r.far,this.materialBokeh=new xl({defines:Object.assign({},g.defines),uniforms:F,vertexShader:g.vertexShader,fragmentShader:g.fragmentShader}),this.uniforms=F,this.fsQuad=new Et(this.materialBokeh),this._oldClearColor=new dl}render(t,r,s){this.scene.overrideMaterial=this.materialDepth,t.getClearColor(this._oldClearColor);let a=t.getClearAlpha(),c=t.autoClear;t.autoClear=!1,t.setClearColor(16777215),t.setClearAlpha(1),t.setRenderTarget(this.renderTargetDepth),t.clear(),t.render(this.scene,this.camera),this.uniforms.tColor.value=s.texture,this.uniforms.nearClip.value=this.camera.near,this.uniforms.farClip.value=this.camera.far,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(r),t.clear(),this.fsQuad.render(t)),this.scene.overrideMaterial=null,t.setClearColor(this._oldClearColor),t.setClearAlpha(a),t.autoClear=c}setSize(t,r){this.materialBokeh.uniforms.aspect.value=t/r,this.renderTargetDepth.setSize(t,r)}dispose(){this.renderTargetDepth.dispose(),this.materialDepth.dispose(),this.materialBokeh.dispose(),this.fsQuad.dispose()}};import{HalfFloatType as Ls,LinearFilter as yl,NearestFilter as ks,ShaderMaterial as rn,Texture as Fs,UniformsUtils as nn,WebGLRenderTarget as Os}from"three";import{Vector2 as an}from"three";var Aa={name:"SMAAEdgesShader",defines:{SMAA_THRESHOLD:"0.1"},uniforms:{tDiffuse:{value:null},resolution:{value:new an(1/1024,1/512)}},vertexShader:`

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

		}`},Ca={name:"SMAAWeightsShader",defines:{SMAA_MAX_SEARCH_STEPS:"8",SMAA_AREATEX_MAX_DISTANCE:"16",SMAA_AREATEX_PIXEL_SIZE:"( 1.0 / vec2( 160.0, 560.0 ) )",SMAA_AREATEX_SUBTEX_SIZE:"( 1.0 / 7.0 )"},uniforms:{tDiffuse:{value:null},tArea:{value:null},tSearch:{value:null},resolution:{value:new an(1/1024,1/512)}},vertexShader:`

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

		}`},ar={name:"SMAABlendShader",uniforms:{tDiffuse:{value:null},tColor:{value:null},resolution:{value:new an(1/1024,1/512)}},vertexShader:`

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

		}`};var rr=class extends Qt{constructor(t,r){super(),this.edgesRT=new Os(t,r,{depthBuffer:!1,type:Ls}),this.edgesRT.texture.name="SMAAPass.edges",this.weightsRT=new Os(t,r,{depthBuffer:!1,type:Ls}),this.weightsRT.texture.name="SMAAPass.weights";let s=this,a=new Image;a.src=this.getAreaTexture(),a.onload=function(){s.areaTexture.needsUpdate=!0},this.areaTexture=new Fs,this.areaTexture.name="SMAAPass.area",this.areaTexture.image=a,this.areaTexture.minFilter=yl,this.areaTexture.generateMipmaps=!1,this.areaTexture.flipY=!1;let c=new Image;c.src=this.getSearchTexture(),c.onload=function(){s.searchTexture.needsUpdate=!0},this.searchTexture=new Fs,this.searchTexture.name="SMAAPass.search",this.searchTexture.image=c,this.searchTexture.magFilter=ks,this.searchTexture.minFilter=ks,this.searchTexture.generateMipmaps=!1,this.searchTexture.flipY=!1,this.uniformsEdges=nn.clone(Aa.uniforms),this.uniformsEdges.resolution.value.set(1/t,1/r),this.materialEdges=new rn({defines:Object.assign({},Aa.defines),uniforms:this.uniformsEdges,vertexShader:Aa.vertexShader,fragmentShader:Aa.fragmentShader}),this.uniformsWeights=nn.clone(Ca.uniforms),this.uniformsWeights.resolution.value.set(1/t,1/r),this.uniformsWeights.tDiffuse.value=this.edgesRT.texture,this.uniformsWeights.tArea.value=this.areaTexture,this.uniformsWeights.tSearch.value=this.searchTexture,this.materialWeights=new rn({defines:Object.assign({},Ca.defines),uniforms:this.uniformsWeights,vertexShader:Ca.vertexShader,fragmentShader:Ca.fragmentShader}),this.uniformsBlend=nn.clone(ar.uniforms),this.uniformsBlend.resolution.value.set(1/t,1/r),this.uniformsBlend.tDiffuse.value=this.weightsRT.texture,this.materialBlend=new rn({uniforms:this.uniformsBlend,vertexShader:ar.vertexShader,fragmentShader:ar.fragmentShader}),this.fsQuad=new Et(null)}render(t,r,s){this.uniformsEdges.tDiffuse.value=s.texture,this.fsQuad.material=this.materialEdges,t.setRenderTarget(this.edgesRT),this.clear&&t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.materialWeights,t.setRenderTarget(this.weightsRT),this.clear&&t.clear(),this.fsQuad.render(t),this.uniformsBlend.tColor.value=s.texture,this.fsQuad.material=this.materialBlend,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(r),this.clear&&t.clear(),this.fsQuad.render(t))}setSize(t,r){this.edgesRT.setSize(t,r),this.weightsRT.setSize(t,r),this.materialEdges.uniforms.resolution.value.set(1/t,1/r),this.materialWeights.uniforms.resolution.value.set(1/t,1/r),this.materialBlend.uniforms.resolution.value.set(1/t,1/r)}getAreaTexture(){return"data:image/png;base64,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"}getSearchTexture(){return"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEIAAAAhCAAAAABIXyLAAAAAOElEQVRIx2NgGAWjYBSMglEwEICREYRgFBZBqDCSLA2MGPUIVQETE9iNUAqLR5gIeoQKRgwXjwAAGn4AtaFeYLEAAAAASUVORK5CYII="}dispose(){this.edgesRT.dispose(),this.weightsRT.dispose(),this.areaTexture.dispose(),this.searchTexture.dispose(),this.materialEdges.dispose(),this.materialWeights.dispose(),this.materialBlend.dispose(),this.fsQuad.dispose()}};var Da="varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",sn="vec3 san(vec3 c){ return any(greaterThan(floatBitsToUint(c) & uvec3(0x7fffffffu), uvec3(0x7f800000u))) ? vec3(0.) : min(c,vec3(6e4)); }";function Bs(e,t,r){let s=t.getRenderTarget(),a=t.getClearColor(new e.Color),c=t.getClearAlpha();t.setClearColor(0,0);try{for(let z of r)z&&(t.setRenderTarget(z),t.clear(!0,!1,!1))}finally{t.setRenderTarget(s),t.setClearColor(a,c)}}function Ns({THREE:e,renderer:t,scene:r,cam:s,cine:a=!0,low:c=!1}){let z=t.getPixelRatio(),g=t.getSize(new e.Vector2),F=Math.max(1,Math.floor(g.x*z)),p=Math.max(1,Math.floor(g.y*z)),V={enabled:!0,shutter:.6,maxLen:.035,minPx:.35,cutDist:400,cutAngle:.7,active:!1},B={enabled:!0,min:.55,max:1.35,ref:-2.4,strength:.5,rateToBright:2.4,rateToDark:.7,linear:1,lumMin:.03,lumMax:24},v={enabled:!1,amount:.65,clamp:.15,depthTol:.06,cutAngle:.5,active:!1},h={enabled:!1,radius:.03,intensity:1,bias:.12,maxPx:48,debug:!1,active:!1},f=new URLSearchParams(location.search).get("hdr")==="rg11b10",I=T=>(f&&(T.texture.internalFormat="R11F_G11F_B10F"),T);if(f){let T=t.getContext(),w=T.texImage2D;T.texImage2D=function(){return arguments.length>=9&&arguments[2]===T.R11F_G11F_B10F&&arguments[6]===T.RGBA&&(arguments[6]=T.RGB),w.apply(T,arguments)}}let R=new $a(t);I(R.renderTarget1),I(R.renderTarget2),R.renderTarget1.depthBuffer=R.renderTarget2.depthBuffer=!1;class ce extends Qt{constructor(){super(),this.needsSwap=!1,this.useRT=!1,this.jx=0,this.jy=0,this.rt=I(new e.WebGLRenderTarget(F,p,{type:e.HalfFloatType,depthTexture:new e.DepthTexture(F,p)}))}render(w,x,K){let N=w.autoClear;if(w.autoClear=!1,w.setRenderTarget(this.useRT?this.rt:K),w.clear(!0,!0,!0),this.jx||this.jy){let E=s.projectionMatrix.elements,$=E[8],xe=E[9],De=this.rt;E[8]+=2*this.jx/De.width,E[9]+=2*this.jy/De.height;try{w.render(r,s)}finally{E[8]=$,E[9]=xe}}else w.render(r,s);w.autoClear=N}setSize(w,x){this.rt.setSize(w,x),this.rt.depthTexture.image.width=w,this.rt.depthTexture.image.height=x}}let se=new ce;R.addPass(se);let j=`
    uniform float near; uniform float far;
    float viewZ(float d){ return (near*far)/((far-near)*d-far); } // perspective depth -> view z (negative)`,L="float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715)))); }";class ne extends Qt{constructor(){super(),this.blur=!1,this.histOk=!1,this.histVP=new e.Matrix4,this.histRel=new e.Matrix4,this.invVP=new e.Matrix4,this.w=F,this.h=p,this.hist=null,this.tmp=null,this.aoA=null,this.aoB=null;let w=(x,K)=>new e.ShaderMaterial({uniforms:x,vertexShader:Da,depthTest:!1,depthWrite:!1,fragmentShader:K});this.u={tColor:{value:null},tDepth:{value:null},invVP:{value:new e.Matrix4},prevVP:{value:new e.Matrix4},scale:{value:.5},maxLen:{value:.035},res:{value:new e.Vector2(F,p)}},this.mBlur=w(this.u,`
        uniform sampler2D tColor; uniform sampler2D tDepth; uniform mat4 invVP; uniform mat4 prevVP; uniform float scale; uniform float maxLen; uniform vec2 res; varying vec2 vUv;
        ${L}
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
          gl_FragColor=vec4(acc/n,1.); }`),this.mCopy=w({tColor:{value:null}},"uniform sampler2D tColor; varying vec2 vUv; void main(){ gl_FragColor=vec4(texture2D(tColor,vUv).rgb,1.); }"),this.uT={tColor:{value:null},tDepth:{value:null},tHist:{value:null},invVP:{value:null},histVP:{value:null},res:{value:new e.Vector2(F,p)},near:{value:1},far:{value:1e3},w:{value:.65},clampK:{value:.15},tol:{value:.06},valid:{value:0}},this.mTrail=w(this.uT,`
        uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tHist; uniform mat4 invVP; uniform mat4 histVP; uniform vec2 res;
        uniform float w, clampK, tol, valid; varying vec2 vUv;
        ${j}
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
          gl_FragColor=vec4(mix(c,h,w*(1.-disocc)),zl); }`),this.uAO={tDepth:{value:null},res:{value:new e.Vector2(F,p)},near:{value:1},far:{value:1e3},pInv:{value:new e.Vector2(1,1)},projScale:{value:500},radius:{value:.02},intensity:{value:1},bias:{value:.12},maxPx:{value:48}},this.mAO=w(this.uAO,`
        uniform sampler2D tDepth; uniform vec2 res; uniform vec2 pInv; uniform float projScale, radius, intensity, bias, maxPx; varying vec2 vUv;
        ${j}
        ${L}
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
          gl_FragColor=vec4(clamp(1.-intensity*occ/3.,0.,1.),-P.z,0.,1.); }`),this.uAOB={tAO:{value:null},dir:{value:new e.Vector2(1,0)},hres:{value:new e.Vector2(F>>1,p>>1)}},this.mAOBlur=w(this.uAOB,`
        uniform sampler2D tAO; uniform vec2 dir; uniform vec2 hres; varying vec2 vUv;
        void main(){
          ivec2 p=ivec2(gl_FragCoord.xy), mx=ivec2(hres)-1; vec2 c=texelFetch(tAO,p,0).xy; float s=c.x, ws=1., k=1./(.03*c.y);
          for(int i=-4;i<=4;i++){ if(i==0) continue;
            vec2 t=texelFetch(tAO,clamp(p+ivec2(dir)*i,ivec2(0),mx),0).xy;
            float wt=exp(-float(i*i)*.125)*max(0.,1.-abs(t.y-c.y)*k); s+=t.x*wt; ws+=wt; }
          gl_FragColor=vec4(s/ws,c.y,0.,1.); }`),this.uAOC={tColor:{value:null},tDepth:{value:null},tAO:{value:null},hres:{value:new e.Vector2(F>>1,p>>1)},near:{value:1},far:{value:1e3},dbg:{value:0}},this.mAOComp=w(this.uAOC,`
        uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tAO; uniform vec2 hres; uniform float dbg; varying vec2 vUv;
        ${j}
        void main(){
          vec4 c=texture2D(tColor,vUv); float d=texture2D(tDepth,vUv).x;
          if(d>=.999999){ gl_FragColor=vec4(c.rgb,1.); return; }
          float z=-viewZ(d), k=1./(.03*z);
          vec2 hp=vUv*hres-.5, f=fract(hp); ivec2 b=ivec2(floor(hp)), mx=ivec2(hres)-1;
          float s=0., ws=1e-4;                                    // joint bilateral upsample: bilinear weights x depth similarity
          for(int y=0;y<2;y++) for(int x=0;x<2;x++){
            vec2 t=texelFetch(tAO,clamp(b+ivec2(x,y),ivec2(0),mx),0).xy;
            float wt=(x==0?1.-f.x:f.x)*(y==0?1.-f.y:f.y)*max(1e-3,1.-abs(t.y-z)*k); s+=t.x*wt; ws+=wt; }
          gl_FragColor=vec4(dbg>.5 ? vec3(.6*s/ws) : c.rgb*(s/ws),1.); }`),this.fsQuad=new Et(this.mCopy),this.taa=!1,this.direct=!1,this.outTex=null,this.mTaa=null}draw(w,x,K){this.fsQuad.material=x,w.setRenderTarget(K),this.fsQuad.render(w)}alloc(){let w=(N,E,$,xe=!0)=>{let De=new e.WebGLRenderTarget(N,E,{type:e.HalfFloatType,depthBuffer:!1,minFilter:$,magFilter:$});return xe?I(De):De},x=Math.max(1,this.w>>1),K=Math.max(1,this.h>>1);(v.enabled||this.taa)&&!this.hist&&(this.hist=[w(this.w,this.h,e.LinearFilter),w(this.w,this.h,e.LinearFilter)],this.histOk=!1,this.zeroHist=!0),h.enabled&&!this.aoA&&(this.aoA=w(x,K,e.NearestFilter,!1),this.aoB=w(x,K,e.NearestFilter,!1)),h.enabled&&(v.enabled||this.taa||this.blur)&&!this.tmp&&(this.tmp=w(this.w,this.h,e.LinearFilter))}render(w,x){this.alloc(),this.zeroHist&&this.hist&&(Bs(e,w,this.hist),this.zeroHist=!1);let K=se.rt.depthTexture,N=se.rt.texture,E=!1,$=s.near,xe=s.far,De=!v.enabled&&!this.taa&&!this.blur;if(this.outTex=x?x.texture:null,h.enabled){let le=s.projectionMatrix.elements;this.uAO.tDepth.value=K,this.uAO.near.value=$,this.uAO.far.value=xe,this.uAO.pInv.value.set(1/le[0],1/le[5]),this.uAO.projScale.value=.5*this.h*le[5],this.uAO.radius.value=h.radius,this.uAO.intensity.value=h.intensity,this.uAO.bias.value=h.bias,this.uAO.maxPx.value=h.maxPx,this.draw(w,this.mAO,this.aoA),this.uAOB.tAO.value=this.aoA.texture,this.uAOB.dir.value.set(1,0),this.draw(w,this.mAOBlur,this.aoB),this.uAOB.tAO.value=this.aoB.texture,this.uAOB.dir.value.set(0,1),this.draw(w,this.mAOBlur,this.aoA);let Le=this.uAOC;Le.tColor.value=N,Le.tDepth.value=K,Le.tAO.value=this.aoA.texture,Le.near.value=$,Le.far.value=xe,Le.dbg.value=h.debug?1:0,this.draw(w,this.mAOComp,De?x:this.tmp),De?E=!0:N=this.tmp.texture}if(v.enabled){let le=this.uT,Le=this.hist[0],ve=this.hist[1];le.tColor.value=N,le.tDepth.value=K,le.tHist.value=Le.texture,le.invVP.value=this.invVP,le.histVP.value=this.histRel,le.near.value=$,le.far.value=xe,le.valid.value=this.histOk?1:0,le.w.value=Math.pow(e.MathUtils.clamp(v.amount,0,.98),e.MathUtils.clamp(me*60,.25,4)),le.clampK.value=v.clamp,le.tol.value=v.depthTol,this.draw(w,this.mTrail,ve),this.hist[0]=ve,this.hist[1]=Le,this.histVP.copy(ge),this.histOk=!0,N=ve.texture}else if(this.taa){let le=this.mTaa.uniforms,Le=this.hist[0],ve=this.hist[1];le.tColor.value=N,le.tDepth.value=K,le.tHist.value=Le.texture,le.invVP.value=this.invVP,le.histVP.value=this.histRel,le.valid.value=this.histOk?1:0,this.draw(w,this.mTaa,ve),this.hist[0]=ve,this.hist[1]=Le,this.histVP.copy(ge),this.histOk=!0,N=ve.texture}this.blur?(this.u.tColor.value=N,this.u.tDepth.value=K,this.draw(w,this.mBlur,x)):!E&&this.direct?this.outTex=N:E||(this.mCopy.uniforms.tColor.value=N,this.draw(w,this.mCopy,x))}setSize(w,x){this.w=w,this.h=x,this.u.res.value.set(w,x),this.uT.res.value.set(w,x),this.uAO.res.value.set(w,x);let K=Math.max(1,w>>1),N=Math.max(1,x>>1);this.uAOB.hres.value.set(K,N),this.uAOC.hres.value.set(K,N);for(let E of[this.tmp,...this.hist||[]])E&&E.setSize(w,x);this.hist&&(this.zeroHist=!0);for(let E of[this.aoA,this.aoB])E&&E.setSize(K,N);this.mTaa&&this.mTaa.uniforms.res.value.set(w,x),this.histOk=!1}dispose(){for(let w of[this.tmp,this.aoA,this.aoB,...this.hist||[]])w&&w.dispose();this.hist=this.tmp=this.aoA=this.aoB=null}}let te=new ne;te.enabled=!1,R.addPass(te);let J=new or(r,s,{focus:30,aperture:1e-4,maxblur:.002});J.materialBokeh.defines.DEPTH_PACKING=0,J.materialBokeh.needsUpdate=!0,J.renderTargetDepth.dispose(),J.render=function(T,w,x){let K=this.uniforms;K.tColor.value=te.enabled?x.texture:se.rt.texture,K.tDepth.value=se.rt.depthTexture,K.nearClip.value=s.near,K.farClip.value=s.far,T.setRenderTarget(this.renderToScreen?null:w),this.fsQuad.render(T)},J.setSize=function(T,w){this.uniforms.aspect.value=T/w},R.addPass(J);let Me=a?{strength:.6,radius:.5,threshold:.72,separableBlurMaterials:[]}:new ea(new e.Vector2(F,p),.8,.5,.72);a||R.addPass(Me);class ze extends Qt{constructor(){super();let w=(x,K)=>new e.WebGLRenderTarget(x,x,{type:K,depthBuffer:!1,magFilter:e.NearestFilter,minFilter:e.NearestFilter});this.t64=w(64,e.HalfFloatType),this.t8=w(8,e.HalfFloatType),this.t1=w(1,e.HalfFloatType),this.sA=w(1,e.FloatType),this.sB=w(1,e.FloatType),this.first=!0,this.snap=!0,this.mDown=new e.ShaderMaterial({uniforms:{tSrc:{value:null},lumMax:{value:24},lumMin:{value:.03}},vertexShader:Da,depthTest:!1,fragmentShader:`
        uniform sampler2D tSrc; uniform float lumMax; uniform float lumMin; varying vec2 vUv;
        void main(){ vec2 base=floor(gl_FragCoord.xy)/64.; vec3 acc=vec3(0.);
          for(int y=0;y<4;y++) for(int x=0;x<4;x++){
            vec2 uv=base+(vec2(float(x),float(y))+.5)/256.;
            vec3 c=texture2D(tSrc,uv).rgb; float l=clamp(dot(c,vec3(.2126,.7152,.0722)),lumMin,lumMax);
            float k=length(uv-.5)*2.; float wt=mix(1.,.35,smoothstep(.2,1.1,k)); // centre-weighted metering
            acc+=vec3(log(l)*wt,wt,l*l*wt); }
          gl_FragColor=vec4(acc/16.,1.); }`}),this.mReduce=new e.ShaderMaterial({uniforms:{tSrc:{value:null}},vertexShader:Da,depthTest:!1,fragmentShader:`
        uniform sampler2D tSrc; varying vec2 vUv;
        void main(){ ivec2 b=ivec2(gl_FragCoord.xy)*8; vec3 acc=vec3(0.);
          for(int y=0;y<8;y++) for(int x=0;x<8;x++) acc+=texelFetch(tSrc,b+ivec2(x,y),0).rgb;
          gl_FragColor=vec4(acc/64.,1.); }`}),this.mAdapt=new e.ShaderMaterial({uniforms:{tAvg:{value:null},tPrev:{value:null},dt:{value:.016},base:{value:1.05},ref:{value:-3.2},strength:{value:.5},eMin:{value:.55},eMax:{value:1.35},up:{value:2.4},down:{value:.7},snap:{value:1},on:{value:1},lin:{value:1}},vertexShader:Da,depthTest:!1,fragmentShader:`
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
        }`}),this.fsQuad=new Et(this.mDown),this.dt=1/60,this._cs=null,this._tm=null}pass(w,x,K){this.fsQuad.material=x,w.setRenderTarget(K),this.fsQuad.render(w)}render(w,x,K){if(this.zeroed||(this.zeroed=!0,Bs(e,w,[this.sA,this.sB])),this._cs!==w.outputColorSpace||this._tm!==w.toneMapping){this._cs=w.outputColorSpace,this._tm=w.toneMapping;let $={};e.ColorManagement.getTransfer(this._cs)===e.SRGBTransfer&&($.SRGB_TRANSFER="");let xe={[e.LinearToneMapping]:"LINEAR_TONE_MAPPING",[e.ReinhardToneMapping]:"REINHARD_TONE_MAPPING",[e.CineonToneMapping]:"CINEON_TONE_MAPPING",[e.ACESFilmicToneMapping]:"ACES_FILMIC_TONE_MAPPING",[e.AgXToneMapping]:"AGX_TONE_MAPPING"}[this._tm];xe&&($[xe]=""),this.mTone.defines=$,this.mTone.needsUpdate=!0}B.enabled&&(this.mDown.uniforms.tSrc.value=K.texture,this.mDown.uniforms.lumMax.value=B.lumMax,this.mDown.uniforms.lumMin.value=B.lumMin,this.pass(w,this.mDown,this.t64),this.mReduce.uniforms.tSrc.value=this.t64.texture,this.pass(w,this.mReduce,this.t8),this.mReduce.uniforms.tSrc.value=this.t8.texture,this.pass(w,this.mReduce,this.t1));let N=this.mAdapt.uniforms;N.tAvg.value=this.t1.texture,N.tPrev.value=this.sA.texture,N.dt.value=Math.min(this.dt,.1),N.base.value=w.toneMappingExposure,N.ref.value=B.ref,N.strength.value=B.strength,N.eMin.value=B.min,N.eMax.value=B.max,N.up.value=B.rateToBright,N.down.value=B.rateToDark,N.lin.value=B.linear,N.snap.value=this.snap?1:0,N.on.value=B.enabled?1:0,this.snap=!1,this.pass(w,this.mAdapt,this.sB);let E=this.sA;this.sA=this.sB,this.sB=E,this.mTone.uniforms.tDiffuse.value=K.texture,this.mTone.uniforms.tExp.value=this.sA.texture,this.pass(w,this.merge?this.mMerge:this.mTone,this.merge||this.renderToScreen?null:x)}}let ke=new ze;R.addPass(ke);let H=new rr(F,p);R.addPass(H);let Se=new $o({uniforms:{tDiffuse:{value:null},ca:{value:.012},time:{value:0},grain:{value:.045},res:{value:new e.Vector2(F,p)}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`uniform sampler2D tDiffuse; uniform float ca; uniform float time; uniform float grain; uniform vec2 res; varying vec2 vUv;
    void main(){
      vec2 c=vUv-.5; float r2=dot(c,c);
      vec2 uv=.5+c*(1.-0.035*r2);              // barrel, pulls the corners in a touch
      vec2 o=c*r2*ca;                           // fringing grows toward the edges, zero at center
      vec3 col=vec3(texture2D(tDiffuse,uv+o).r, texture2D(tDiffuse,uv).g, texture2D(tDiffuse,uv-o).b);
      col*=mix(1.,smoothstep(0.75,0.12,r2*1.6),0.55); // vignette
      float n=fract(sin(dot(floor(vUv*res)+fract(time*7.31)*91.7,vec2(12.9898,78.233)))*43758.5453);
      col+=(n-.5)*grain*(1.-dot(col,vec3(.33))*0.6); // grain sits mostly in the shadows, like film
      gl_FragColor=vec4(col,1.); }`});a||R.addPass(Se);let G=a?Sl({THREE:e,renderer:t,cam:s,composer:R,scenePass:se,mbPass:te,dof:J,tonePass:ke,smaa:H,bloom:Me,FS_VERT:Da,low:c,hdr:I}):null,ge=new e.Matrix4,Z=new e.Matrix4,he=new e.Matrix4,Pe=new e.Matrix4,Ze=new e.Matrix4,Ge=new e.Vector3,Ve=new e.Vector3,we=new e.Quaternion,Ke=1,Fe=new URLSearchParams(location.search).get("postpr")!=="0",We=!1,me=1/60,X=!1,b=F;function O(T,w){t.setSize(T,w),s.aspect=T/w,s.updateProjectionMatrix();let x=t.getPixelRatio();b=Math.max(1,Math.floor(T*x)),Fe&&R.setPixelRatio(x),R.setSize(T,w),Se.uniforms.res.value.set(T,w),X=!0,G&&G.setSize()}function A({dt:T=1/60,t:w=0,ca:x,focus:K,aperture:N,maxblur:E}={}){me=Math.max(T,1e-4),ke.dt=me,K!==void 0&&(J.uniforms.focus.value=K),N!==void 0&&(J.uniforms.aperture.value=N),E!==void 0&&(J.uniforms.maxblur.value=E),x!==void 0&&(Se.uniforms.ca.value=x),Se.uniforms.time.value=w,G&&(G.time=w);let $=!!G&&G.taaOn()&&!v.enabled;s.updateMatrixWorld(),ge.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),Ge.setFromMatrixPosition(s.matrixWorld),Pe.makeTranslation(Ge.x,Ge.y,Ge.z),he.copy(ge).invert().premultiply(Ze.makeTranslation(-Ge.x,-Ge.y,-Ge.z));let xe=!1,De=We?s.position.distanceTo(Ve):0,le=We?we.angleTo(s.quaternion):0;if(We&&!X&&V.enabled){let ct=Math.min(Math.max(K===void 0?J.uniforms.focus.value:K,3),60),$e=s.fov*Math.PI/180,wt=(le+De/ct)/$e*p,zt=e.MathUtils.clamp(V.shutter*(1/60)/me,.15,2);if(De<V.cutDist&&le<V.cutAngle&&wt*zt>V.minPx){xe=!0;let Ct=te.u;Ct.prevVP.value.multiplyMatrices(Z,Pe),Ct.invVP.value.copy(he),Ct.scale.value=zt,Ct.maxLen.value=V.maxLen}}let Le=v.enabled||$;(!Le||!We||X||De>=V.cutDist||le>=Math.min(V.cutAngle,v.cutAngle))&&(te.histOk=!1),Le?(te.invVP.copy(he),te.histRel.multiplyMatrices(te.histVP,Pe)):te.hist&&(te.hist.forEach(ct=>ct.dispose()),te.hist=null),!h.enabled&&te.aoA&&(te.aoA.dispose(),te.aoB.dispose(),te.aoA=te.aoB=null),!h.enabled&&te.tmp&&(te.tmp.dispose(),te.tmp=null),te.blur=xe,te.taa=$;let ve=xe||v.enabled||h.enabled||$;V.active=xe,v.active=v.enabled,h.active=h.enabled;let at=.4*J.uniforms.maxblur.value*b>=Ke;te.enabled=ve,J.enabled=at,se.useRT=ve||at||!!G,G&&G.jitter($),Z.copy(ge),Ve.copy(s.position),we.copy(s.quaternion),We=!0,X=!1}function W(){G?G.render():R.render(me)}function Y({fx:T=!0}={}){if(G){let x=[se.enabled,te.enabled,te.blur,te.taa,J.enabled,v.enabled,h.enabled];try{se.enabled=!1,te.enabled=!0,J.enabled=!0,v.enabled=!1,h.enabled=T,te.blur=!0,te.taa=!0,G.render(!0,0),te.blur=!1,te.taa=!1,h.enabled=!1,v.enabled=T,G.render(!0,1)}finally{[se.enabled,te.enabled,te.blur,te.taa,J.enabled,v.enabled,h.enabled]=x,te.histOk=!1,ke.snap=!0,X=!0}return}let w=[se.enabled,se.useRT,te.enabled,te.blur,J.enabled,v.enabled,h.enabled];try{se.enabled=!1,se.useRT=!0,te.enabled=!0,J.enabled=!0,te.blur=!0,v.enabled=h.enabled=T,R.render(1/60),te.blur=!1,v.enabled=h.enabled=!1,R.render(1/60)}finally{[se.enabled,se.useRT,te.enabled,te.blur,J.enabled,v.enabled,h.enabled]=w,te.histOk=!1,ke.snap=!0,X=!0}}let ae=new Float32Array(4);function D(){return t.readRenderTargetPixels(ke.sA,0,0,1,1,ae),{exposure:ae[0],lnLum:ae[1]}}return{composer:R,dof:J,lens:Se,bloom:Me,smaa:H,setSize:O,update:A,render:W,warm:Y,motion:V,auto:B,trails:v,ao:h,resetMotion(){X=!0},snapExposure(){ke.snap=!0},getExposure:D,cine:!!G,fx:G?G.fx:null,look:G?G.look:null,grade:G?G.grade:null,lensFrame:G?T=>G.lensFrame(T):()=>{},scrim:G?(T,w,x,K,N)=>G.scrim(T,w,x,K,N):()=>{},edge:G?(T,w,x,K)=>G.edge(T,w,x,K):()=>{},setDofHalf:G?T=>G.setDofHalf(T):()=>{},setQuality:G?T=>G.setQuality(T):()=>{},setPostQuality:G?T=>G.setQuality(T):()=>{},getQuality:()=>G?G.level:-1,get toneMerge(){return G?G.toneMerge:!1},set toneMerge(T){G&&(G.toneMerge=T)},get frame(){return G?G.frame:0},set frame(T){G&&(G.frame=T)},gpuTimes:G?()=>G.gpuTimes():()=>null}}var ln=`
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
`,Ml=new Set;function Sl({THREE:e,renderer:t,cam:r,composer:s,scenePass:a,mbPass:c,dof:z,tonePass:g,smaa:F,bloom:p,FS_VERT:V,low:B=!1,hdr:v=h=>h}){let h=e.HalfFloatType,f=e.LinearFilter,I=(ie=!0)=>{let de=new e.WebGLRenderTarget(1,1,{type:h,depthBuffer:!1,minFilter:f,magFilter:f,generateMipmaps:!1});return ie?v(de):de},R=new Et(null),ce=(ie,de)=>new e.ShaderMaterial({uniforms:de,vertexShader:V,fragmentShader:ie,depthTest:!1,depthWrite:!1}),se=(ie,de)=>{R.material=ie,t.setRenderTarget(de),R.render(t)},j={flash:0,heat:0,heatAt:null,dirt:0,streak:1,streakAdd:0,bloom:0},L={bloom:.5,threshold:1,knee:.6,streakThr:6,streak:0,streakTint:new e.Color(.86,.92,1),vignette:.3,grain:.04,taaStill:.9,taaMove:.7},ne={expK:1,wr:1,wg:1,wb:1,contrast:1,saturation:1,lift:0,gamma:1,gain:1},te=[{aa:0,div:2,lv:3,streak:!1},{aa:1,div:2,lv:4,streak:!0},{aa:2,div:1,lv:5,streak:!0},{aa:3,div:1,lv:5,streak:!0}],J=[.46,.3,.15,.06,.03],Me=-1,ze=te[3],ke=!1,H=0,Se=I(!1),G=!1;z.uniforms.uW={value:1};let ge=new e.ShaderMaterial({uniforms:z.uniforms,defines:{...z.materialBokeh.defines},vertexShader:V,depthTest:!1,depthWrite:!1,fragmentShader:tr.fragmentShader.replace("uniform float aspect;","uniform float aspect; uniform float uW;").replace(/gl_FragColor = col \/ 41\.0;\s*gl_FragColor\.a = 1\.0;/,"gl_FragColor = vec4( col.rgb / 41.0, clamp( dofblur.x * 0.4 * uW / 1.5, 0.0, 1.0 ) );")}),Z=new e.ShaderMaterial({uniforms:{tSharp:{value:null},tBlur:{value:null}},vertexShader:V,depthTest:!1,depthWrite:!1,fragmentShader:"uniform sampler2D tSharp, tBlur; varying vec2 vUv; void main(){ vec4 b = texture2D(tBlur, vUv); gl_FragColor = vec4(mix(texture2D(tSharp, vUv).rgb, b.rgb, b.a), 1.); }"}),he=I(),Pe=[],Ze=[],Ge=[I(),I()];for(let ie=0;ie<5;ie++)Pe.push(I()),Ze.push(I());let Ve=ce(`
    uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThr, uKnee; varying vec2 vUv;
    ${sn}
    vec3 tap(vec2 o){ return san(texture2D(tSrc,vUv+o*uTexel).rgb); }
    float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
    void main(){
      vec3 a=tap(vec2(-1,-1)), b=tap(vec2(1,-1)), c=tap(vec2(-1,1)), e=tap(vec2(1,1));
      float wa=1./(1.+lum(a)), wb=1./(1.+lum(b)), wc=1./(1.+lum(c)), we=1./(1.+lum(e));   // Karis average: no fireflies
      vec3 m=(a*wa+b*wb+c*wc+e*we)/(wa+wb+wc+we);
      float l=lum(m), s=clamp(l-uThr+uKnee,0.,2.*uKnee); s=s*s/(4.*uKnee+1e-5);
      gl_FragColor=vec4(m*max(s,l-uThr)/max(l,1e-4),1.); }`,{tSrc:{value:null},uTexel:{value:new e.Vector2},uThr:{value:1},uKnee:{value:.6}}),we=ce(`
    uniform sampler2D tSrc; uniform vec2 uDir; varying vec2 vUv;
    void main(){
      vec3 c=texture2D(tSrc,vUv).rgb*.227027;
      c+=(texture2D(tSrc,vUv+uDir*1.3846154).rgb+texture2D(tSrc,vUv-uDir*1.3846154).rgb)*.3162162;
      c+=(texture2D(tSrc,vUv+uDir*3.2307692).rgb+texture2D(tSrc,vUv-uDir*3.2307692).rgb)*.0702703;
      gl_FragColor=vec4(c,1.); }`,{tSrc:{value:null},uDir:{value:new e.Vector2}}),Ke=ce(`
    uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThr; varying vec2 vUv;
    void main(){
      vec3 c=(texture2D(tSrc,vUv+vec2(-.5,-1.)*uTexel).rgb+texture2D(tSrc,vUv+vec2(.5,-1.)*uTexel).rgb
             +texture2D(tSrc,vUv+vec2(-.5,1.)*uTexel).rgb+texture2D(tSrc,vUv+vec2(.5,1.)*uTexel).rgb)*.25;
      float l=dot(c,vec3(.2126,.7152,.0722));
      gl_FragColor=vec4(c*max(l-uThr,0.)/max(l,1e-4),1.); }`,{tSrc:{value:null},uTexel:{value:new e.Vector2},uThr:{value:6}}),Fe=ce(`
    uniform sampler2D tSrc; uniform float uStep; uniform float uTx; varying vec2 vUv;
    void main(){ vec3 c=texture2D(tSrc,vUv).rgb; float ws=1.;
      for(int i=1;i<=6;i++){ float w=exp(-float(i)*.42); vec2 o=vec2(float(i)*uStep*uTx,0.);
        c+=(texture2D(tSrc,vUv+o).rgb+texture2D(tSrc,vUv-o).rgb)*w; ws+=2.*w; }
      gl_FragColor=vec4(c/ws,1.); }`,{tSrc:{value:null},uStep:{value:1},uTx:{value:1}});c.mTaa=ce(`
    uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tHist; uniform mat4 invVP; uniform mat4 histVP; uniform vec2 res;
    uniform float valid, wStill, wMove; varying vec2 vUv;
    vec3 yc(vec3 c){ return vec3(dot(c,vec3(.25,.5,.25)), dot(c,vec3(.5,0.,-.5)), dot(c,vec3(-.25,.5,-.25))); }
    vec3 rgb(vec3 y){ return vec3(y.x+y.y-y.z, y.x+y.z, y.x-y.y-y.z); }
    ${sn}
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
      gl_FragColor=vec4(max((c*wc+h*wh)/(wc+wh),vec3(0.)),1.); }`,{tColor:{value:null},tDepth:{value:null},tHist:{value:null},invVP:{value:null},histVP:{value:null},res:{value:new e.Vector2(1,1)},valid:{value:0},wStill:{value:.9},wMove:{value:.7}}),c.direct=!0;let We=Al(e),me={tDiffuse:{value:null},tExp:{value:null},tB0:{value:Ze[0].texture},tB1:{value:Ze[1].texture},tB2:{value:Ze[2].texture},tB3:{value:Ze[3].texture},tB4:{value:Ze[4].texture},tS:{value:Ge[1].texture},tDirt:{value:We},uBw:{value:new e.Vector4},uBw4:{value:0},uBloom:{value:.3},uStreak:{value:0},uSTint:{value:L.streakTint},uFlash:{value:0},uDirt:{value:0},uDial:{value:0},uExpK:{value:1},uWB:{value:new e.Vector3(1,1,1)},uCon:{value:1},uSat:{value:1},uLift:{value:0},uGam:{value:1},uGain:{value:1}},X=`uniform sampler2D tDiffuse, tExp, tB0, tB1, tB2, tB3, tB4, tS, tDirt; uniform vec4 uBw; uniform float uBw4, uBloom, uStreak, uFlash, uDirt; uniform vec3 uSTint;
    uniform float uDial, uExpK, uCon, uSat, uLift, uGam, uGain; uniform vec3 uWB;`,b=`
    ${sn}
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
      return o; }`;g.mTone=ce(`
    ${X}
    varying vec2 vUv;
    ${ln}
    ${b}
    void main(){ gl_FragColor=vec4(toneAt(vUv),1.); }`,me);let O={tDiffuse:{value:null},res:{value:new e.Vector2(1,1)},time:{value:0},grain:{value:L.grain},vig:{value:L.vignette},heat:{value:0},heatAt:{value:new e.Vector2(.5,.5)},heatLocal:{value:0},fxaa:{value:0},scrim:{value:new e.Vector4(.5,.5,1,1)},scrimK:{value:0},edgeC:{value:new e.Vector3},edgeK:{value:0},edgeH:{value:.3},edgeG:{value:0}},A="uniform vec4 scrim; uniform vec3 edgeC; uniform float time, grain, vig, scrimK, edgeK, edgeH, edgeG;",W=`
    float vh(vec2 p){ return cH12(p*1.17+.31); }
    vec3 lensFinish(vec3 col){
      vec2 c=vUv-.5; float r2=dot(c,c);
      col*=mix(1.,smoothstep(.75,.12,r2*1.6),vig);
      if(scrimK>0.){ vec2 q=(vUv-scrim.xy)/scrim.zw; col*=1.-scrimK*exp(-dot(q,q)); } // a printer's burn under the copy, never a box
      float ey=vUv.y/edgeH;
      col+=edgeG*vec3(1.,.6,.32)*exp(-(ey-.8)*(ey-.8)*2.5);                   // warm haze rising off the bottom of the frame, just above the fade
      col=clamp(cineGrain(col,gl_FragCoord.xy,time,grain),0.,1.);
      if(edgeK>0.){ float m=1.-smoothstep(0.,1.,ey); col=mix(col,edgeC,edgeK*m*m*(3.-2.*m)); } // after the grain: the last rows are the next section's colour exactly
      return col; }`,Y=ce(`
    uniform sampler2D tDiffuse; uniform vec2 res, heatAt; uniform float heat, heatLocal, fxaa; ${A} varying vec2 vUv;
    ${ln}
    ${W}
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
      gl_FragColor=vec4(lensFinish(col),1.); }`,O),ae=new URLSearchParams(location.search).get("tonemerge")!=="0";g.mMerge=ce(`
    ${X} ${A} varying vec2 vUv;
    ${ln}
    ${b}
    ${W}
    void main(){ gl_FragColor=vec4(lensFinish(toneAt(vUv)),1.); }`,Object.assign({},O,me)),g.merge=!1;let D=1,T=1,w=1,x=1;function K(){D=s.renderTarget1.width,T=s.renderTarget1.height,O.res.value.set(D,T),w=Math.max(1,D>>ze.div),x=Math.max(1,T>>ze.div),Se.setSize(Math.max(1,D>>1),Math.max(1,T>>1)),he.setSize(w,x),Ve.uniforms.uTexel.value.set(.5*(1<<ze.div)/D,.5*(1<<ze.div)/T);let ie=w,de=x;for(let l=0;l<5;l++){let C=Math.max(1,l?ie>>1:ie),M=Math.max(1,l?de>>1:de);Pe[l].setSize(C,M),Ze[l].setSize(C,M),ie=C,de=M}let He=Math.max(1,w>>1),et=Math.max(1,x>>2);Ge[0].setSize(He,et),Ge[1].setSize(He,et),Ke.uniforms.uTexel.value.set(1/w,1/x);let ut=0;for(let l=0;l<ze.lv;l++)ut+=J[l];let tt=l=>l<ze.lv?J[l]/ut:0;me.uBw.value.set(tt(0),tt(1),tt(2),tt(3)),me.uBw4.value=tt(4),c.histOk=!1}function N(ie){ke=!0,ie=Math.max(0,Math.min(3,Math.round(+ie||0))),ie!==Me&&(Me=ie,ze=te[ie],Lt.level=ie,K(),ze.aa!==3&&c.hist&&(c.hist.forEach(de=>de.dispose()),c.hist=null,c.histOk=!1))}let E=t.getContext(),$=E.getExtension&&E.getExtension("EXT_disjoint_timer_query_webgl2"),xe={},De=[],le=!1,Le=ie=>{if(!le||!$)return null;let de=E.createQuery();return E.beginQuery($.TIME_ELAPSED_EXT,de),[ie,de]},ve=ie=>{ie&&(E.endQuery($.TIME_ELAPSED_EXT),De.push(ie))};function at(){if(!$||!De.length)return;let ie=E.getParameter($.GPU_DISJOINT_EXT);for(let de=De.length-1;de>=0;de--){let[He,et]=De[de];if(E.getQueryParameter(et,E.QUERY_RESULT_AVAILABLE)){if(!ie){let ut=E.getQueryParameter(et,E.QUERY_RESULT)/1e6;xe[He]=xe[He]==null?ut:xe[He]*.9+ut*.1}E.deleteQuery(et),De.splice(de,1)}}}let ct=()=>s.renderTarget1,$e=()=>s.renderTarget2,wt=ie=>ie===ct().texture?$e():ct(),zt={texture:null},Ct=(ie,de)=>{let He=1,et=0;for(;ie>0;)He/=de,et+=He*(ie%de),ie=Math.floor(ie/de);return et};function Vt(ie){if(!ie){a.jx=a.jy=0;return}let de=H%8+1;a.jx=Ct(de,2)-.5,a.jy=Ct(de,3)-.5}function Tt(ie=!1,de=0){Me<0&&(N(B?1:3),ke=!1),H++,at();let He=t,et=ie?de?{aa:1,lv:5,streak:!0}:{aa:2,lv:5,streak:!0}:ze,ut=Le("scene");a.enabled&&(a.useRT=!0,a.render(He)),ve(ut);let tt=a.rt.texture;if(ut=Le("hdrfx"),c.enabled){let ee=c.mTaa.uniforms;ee.wStill.value=L.taaStill,ee.wMove.value=L.taaMove,c.render(He,ct()),tt=c.outTex||ct().texture}if(ve(ut),ut=Le("dof"),z.enabled){let ee=z.uniforms,Q=wt(tt);ee.tColor.value=tt,ee.tDepth.value=a.rt.depthTexture,ee.nearClip.value=r.near,ee.farClip.value=r.far,(G||ie)&&(ee.uW.value=D,se(ge,Se),Z.uniforms.tSharp.value=tt,Z.uniforms.tBlur.value=Se.texture,se(Z,Q)),(!G||ie)&&(He.setRenderTarget(Q),z.fsQuad.render(He)),tt=Q.texture}ve(ut),ut=Le("bloom"),Ve.uniforms.tSrc.value=tt,Ve.uniforms.uThr.value=L.threshold,Ve.uniforms.uKnee.value=L.knee,se(Ve,he);for(let ee=0;ee<et.lv;ee++){let Q=Pe[ee].width,_=Pe[ee].height;we.uniforms.tSrc.value=ee?Ze[ee-1].texture:he.texture,we.uniforms.uDir.value.set(1/Q,0),se(we,Pe[ee]),we.uniforms.tSrc.value=Pe[ee].texture,we.uniforms.uDir.value.set(0,1/_),se(we,Ze[ee])}let l=L.streak+j.streakAdd,C=et.streak&&(ie||j.streak>0&&l>0);if(C){Ke.uniforms.tSrc.value=he.texture,Ke.uniforms.uThr.value=Math.max(0,L.streakThr-L.threshold),se(Ke,Ge[1]);let ee=1/Ge[0].width;Fe.uniforms.uTx.value=ee,Fe.uniforms.tSrc.value=Ge[1].texture,Fe.uniforms.uStep.value=1,se(Fe,Ge[0]),Fe.uniforms.tSrc.value=Ge[0].texture,Fe.uniforms.uStep.value=4,se(Fe,Ge[1]),Fe.uniforms.tSrc.value=Ge[1].texture,Fe.uniforms.uStep.value=16,se(Fe,Ge[0]),me.tS.value=Ge[0].texture}ve(ut);let M=ie?.5:Math.max(0,j.heat),S=ae&&!ie&&M<=0&&(et.aa===0||et.aa===3);O.time.value=Lt.time,O.fxaa.value=et.aa===1?1:0,O.grain.value=L.grain,O.vig.value=L.vignette,O.heat.value=M,j.heatAt?(O.heatAt.value.set(j.heatAt[0],j.heatAt[1]),O.heatLocal.value=1):O.heatLocal.value=0,ut=Le("tone");let d=p.strength;me.uBloom.value=L.bloom*d*(1+j.bloom),me.uStreak.value=C?l*j.streak:0,me.uFlash.value=ie?.5:Math.min(1,Math.max(0,j.flash)),me.uDirt.value=ie?1:Math.max(0,j.dirt);let k=ne,m=k.expK!==1||k.wr!==1||k.wg!==1||k.wb!==1||k.contrast!==1||k.saturation!==1||k.lift!==0||k.gamma!==1||k.gain!==1;me.uDial.value=m?1:0,m&&(me.uExpK.value=k.expK,me.uWB.value.set(k.wr,k.wg,k.wb),me.uCon.value=k.contrast,me.uSat.value=k.saturation,me.uLift.value=k.lift,me.uGam.value=1/Math.max(.05,k.gamma),me.uGain.value=k.gain),g.merge=S;let q=wt(tt);if(zt.texture=tt,g.render(He,q,zt),tt=q.texture,ve(ut),!S){if(ut=Le("aa"),et.aa===2){let ee=wt(tt);F.renderToScreen=!1,F.render(He,ee,q),tt=ee.texture}ve(ut),ut=Le("lens"),O.tDiffuse.value=tt,se(Y,null),ie&&se(g.mMerge,null),ve(ut)}}let Lt={fx:j,look:L,grade:ne,level:Me,time:0,taaOn:()=>Me<0?!B:ze.aa===3,get toneMerge(){return ae},set toneMerge(ie){ae=!!ie},get frame(){return H},set frame(ie){H=ie|0},jitter:Vt,render:Tt,setSize:K,setQuality:N,setDofHalf(ie){G=!!ie},profile(ie=!0){return le=!!ie&&!!$,le},scrim(ie,de,He,et,ut){O.scrim.value.set(ie,de,Math.max(.001,He),Math.max(.001,et)),O.scrimK.value=Math.max(0,ut)},edge(ie,de,He,et){O.edgeK.value=Math.max(0,Math.min(1,ie)),O.edgeC.value.set(de[0],de[1],de[2]),O.edgeH.value=Math.max(.05,He),O.edgeG.value=Math.max(0,et)},lensFrame({entry:ie=-1,gR:de=-1,plume:He=null}={}){let et=(q,ee,Q)=>{let _=Math.min(1,Math.max(0,(Q-q)/(ee-q)));return _*_*(3-2*_)},ut=(q,ee,Q)=>Math.exp(-(((q-ee)/Q)**2)),tt=ie>0&&ie<1?1:0,l=ie,C=tt*.9*et(.05,.22,l)*(1-et(.42,.62,l)),M=tt*.85*ut(l,.3,.045),S=tt*.7*et(.16,.3,l)*(1-et(.3,.52,l)),d=tt*.6*et(.1,.3,l)*(1-et(.3,.55,l)),k=de>=.78?et(.79,.83,de):0,m=de>=.78?.25*ut(de,.835,.012):0;j.heat=Math.max(C,He?.55*k:0),j.heatAt=C>=.55*k||!He?null:[He[0],He[1]],j.flash=Math.max(M,m),j.dirt=Math.max(S,.45*k),j.bloom=Math.max(d,.25*k),j.streak=1+.3*k,j.streakAdd=.3*k},gpuTimes(){le=!!$;let ie={},de=0;for(let He in xe)ie[He]=+xe[He].toFixed(3),de+=xe[He];return ie.total=+de.toFixed(3),ie.supported=!!$,ie}};return K(),Ml.add(Lt),Lt}function Al(e){if(typeof document>"u")return null;let t=document.createElement("canvas");t.width=512,t.height=288;let r=t.getContext("2d"),s=7,a=()=>(s=s*16807%2147483647)/2147483647;r.fillStyle="#000",r.fillRect(0,0,512,288),r.globalCompositeOperation="lighter";for(let z=0;z<90;z++){let g=a()*512,F=a()*288,p=3+a()*a()*46,V=.03+a()*.09,B=r.createRadialGradient(g,F,0,g,F,p);B.addColorStop(0,`rgba(255,238,214,${V})`),B.addColorStop(.6,`rgba(255,232,206,${V*.45})`),B.addColorStop(1,"rgba(0,0,0,0)"),r.fillStyle=B,r.beginPath(),r.arc(g,F,p,0,6.2832),r.fill()}r.lineWidth=2;for(let z=0;z<7;z++){let g=a()*512,F=a()*288,p=14+a()*30,V=.05+a()*.05;r.strokeStyle=`rgba(255,236,220,${V})`,r.beginPath();for(let B=0;B<=6;B++){let v=B/6*6.2832+.3;r[B?"lineTo":"moveTo"](g+p*Math.cos(v),F+p*Math.sin(v))}r.stroke()}let c=new e.CanvasTexture(t);return c.colorSpace=e.NoColorSpace,c}var Cl=Math.log2(512),Dl=e=>()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},sr=`
uniform sampler2D tNz;
float nzFb(vec2 p){ return textureLod(tNz, p * ${(1/32).toFixed(8)}, 0.).r; }
float nzFbm(vec2 p, float fw){ return textureLod(tNz, p * ${(1/32).toFixed(8)}, clamp(log2(max(fw, 1e-6) * 16.) + .5, 0., ${Cl-1}.)).g; }`,nr=null;function Vs(e){if(nr&&nr.THREE===e)return nr.tex;let t=512,r=5,s=new Float32Array(t*t*2),a=new Float32Array(t*t),c=new Float32Array(t*t);for(let B=0;B<r;B++){let v=32<<B,h=Dl(1009+B*7919),f=new Float32Array(v*v);for(let j=0;j<f.length;j++)f[j]=h();let I=.31+B*.43,R=.5**(B+1),ce=B<4?a:c,se=1/16*(1<<B);for(let j=0;j<t;j++){let L=(j+.5)*se+I,ne=Math.floor(L),te=L-ne,J=te*te*(3-2*te),Me=ne%v*v,ze=(ne+1)%v*v;for(let ke=0;ke<t;ke++){let H=(ke+.5)*se+I,Se=Math.floor(H),G=H-Se,ge=G*G*(3-2*G),Z=Se%v,he=(Se+1)%v,Pe=f[Me+Z],Ze=f[Me+he],Ge=f[ze+Z],Ve=f[ze+he],we=Pe+(Ze-Pe)*ge,Ke=Ge+(Ve-Ge)*ge;ce[j*t+ke]+=R*(we+(Ke-we)*J)}}}for(let B=0;B<t*t;B++)s[B*2]=a[B],s[B*2+1]=a[B]+c[B];let z=e.DataUtils.toHalfFloat,g=[],F=s,p=t;for(;;){let B=new Uint16Array(p*p*2);for(let f=0;f<B.length;f++)B[f]=z(F[f]);if(g.push({data:B,width:p,height:p}),p===1)break;let v=p>>1,h=new Float32Array(v*v*2);for(let f=0;f<v;f++)for(let I=0;I<v;I++)for(let R=0;R<2;R++){let ce=(2*f*p+2*I)*2+R;h[(f*v+I)*2+R]=(F[ce]+F[ce+2]+F[ce+p*2]+F[ce+p*2+2])*.25}F=h,p=v}let V=new e.DataTexture(g[0].data,t,t,e.RGFormat,e.HalfFloatType);return V.mipmaps=g,V.generateMipmaps=!1,V.wrapS=V.wrapT=e.RepeatWrapping,V.minFilter=e.LinearMipmapLinearFilter,V.magFilter=e.LinearFilter,V.needsUpdate=!0,V.name="film-noise",nr={THREE:e,tex:V},V}var ir={value:4096},lr=`uniform int uRoll;
`;var qo=7e3,zl=[-1,.22,-.55];function za(e,t,r){let s=e*Math.PI/180,a=t*Math.PI/180;return new r(Math.cos(a)*Math.cos(s),Math.sin(a),-Math.cos(a)*Math.sin(s))}function Pl(e,t,r){let s=e.Vector3,a=za(266.40499,-28.93617,s),c=za(192.85948,27.12825,s),z=new s().crossVectors(c,a),g=t.clone().normalize(),F=r.clone().sub(g.clone().multiplyScalar(r.dot(g))).normalize(),p=new s().crossVectors(F,g),V=new e.Matrix4().makeBasis(a,z,c),v=new e.Matrix4().makeBasis(g,p,F).multiply(V.transpose());return new e.Quaternion().setFromRotationMatrix(v)}function Ll(e){let t=e.Vector3,r=new t(...zl).normalize(),s=new t(0,1,0).addScaledVector(r,-r.y).normalize(),a=new t().crossVectors(r,s).normalize(),c=30*Math.PI/180,z=72*Math.PI/180,g=a.clone().multiplyScalar(Math.cos(c)).addScaledVector(s,Math.sin(c)),F=new t().crossVectors(r,g).normalize(),p=r.clone().multiplyScalar(Math.cos(z)).addScaledVector(g,Math.sin(z));return Pl(e,p,F)}var kl=`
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
}`,Fl=`
uniform float uGain; varying vec3 vCol; varying float vI;
void main(){
  float d = length(gl_PointCoord - 0.5) * 2.;
  float core = 1. - smoothstep(0., 1., d);     // round falloff (same curve as before, written with ordered edges)
  float a = core * core;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vCol * vI * a * uGain, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,Ol="varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",Bl=`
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
}`,Nl=kl.replace("gl_PointSize = s * uPx;","float ps = s * uPx, pw = max(ps, 2.2); vI *= (ps * ps) / (pw * pw) * 1.25; gl_PointSize = pw;"),Vl=Fl.replace(`float core = 1. - smoothstep(0., 1., d);     // round falloff (same curve as before, written with ordered edges)
  float a = core * core;`,"float a = exp(-d * d * 4.5);"),Ul=`
attribute float aI; uniform float uPx; varying float vI;
void main(){ vI = aI; gl_PointSize = 2.0 * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,Il=`
varying float vI;
void main(){ float d = length(gl_PointCoord - 0.5) * 2.; float a = exp(-d * d * 3.); if (a < 0.01) discard;
  gl_FragColor = vec4(vec3(1., 0.93, 0.86) * vI * a, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;async function Us({THREE:e,scene:t,starsUrl:r,milkyUrl:s,rotation:a=null,milkyWay:c=!0,milkyWayIntensity:z=.3,starGain:g=1,pixelRatio:F=null}={}){z*=1.7;let V=e.Vector3,B=new e.Group;B.name="sky",B.frustumCulled=!1,a&&a.isQuaternion?B.quaternion.copy(a):a&&a.isEuler?B.setRotationFromEuler(a):Array.isArray(a)?B.rotation.set(a[0],a[1],a[2]):B.quaternion.copy(Ll(e));let v=await(await fetch(r)).arrayBuffer(),h=new Float32Array(v),f=h.length/5,I=new Float32Array(f*3),R=new Float32Array(f),ce=new Float32Array(f);for(let J=0;J<f;J++)I[J*3]=h[J*5]*qo,I[J*3+1]=h[J*5+1]*qo,I[J*3+2]=h[J*5+2]*qo,R[J]=h[J*5+3],ce[J]=h[J*5+4];let se=new e.BufferGeometry;se.setAttribute("position",new e.BufferAttribute(I,3)),se.setAttribute("aMag",new e.BufferAttribute(R,1)),se.setAttribute("aBV",new e.BufferAttribute(ce,1));let j=new e.ShaderMaterial({vertexShader:Nl,fragmentShader:Vl,uniforms:{uPx:{value:F||Math.min(window.devicePixelRatio||1,2)},uGain:{value:g}},transparent:!0,blending:e.AdditiveBlending,depthWrite:!1,depthTest:!0,fog:!1}),L=new e.Points(se,j);L.frustumCulled=!1,L.renderOrder=-9,L.name="sky-stars",B.add(L);{let J=za(192.85948,27.12825,V),Me=26e3,ze=new Float32Array(Me*3),ke=new Float32Array(Me),H=new V,Se=99,G=()=>(Se=Se*16807%2147483647)/2147483647;for(let he=0,Pe=0;he<Me;Pe++){H.set(G()*2-1,G()*2-1,G()*2-1);let Ze=H.length();if(Ze>1||Ze<.05)continue;H.divideScalar(Ze);let Ge=Math.abs(H.dot(J));G()>.12+.88*Math.exp(-Ge*Ge/.02)||(ze[he*3]=H.x*qo*.995,ze[he*3+1]=H.y*qo*.995,ze[he*3+2]=H.z*qo*.995,ke[he]=.035+.11*Math.pow(G(),3),he++)}let ge=new e.BufferGeometry;ge.setAttribute("position",new e.BufferAttribute(ze,3)),ge.setAttribute("aI",new e.BufferAttribute(ke,1));let Z=new e.Points(ge,new e.ShaderMaterial({vertexShader:Ul,fragmentShader:Il,uniforms:{uPx:j.uniforms.uPx},transparent:!0,blending:e.AdditiveBlending,depthWrite:!1,depthTest:!0,fog:!1}));Z.frustumCulled=!1,Z.renderOrder=-9,Z.name="sky-starhaze",B.add(Z)}let ne=null;if(c){let J=await Do(e,s,{flipY:!0}).catch(()=>null);if(J){J.colorSpace=e.SRGBColorSpace,J.anisotropy=4,J.wrapS=e.RepeatWrapping;let Me=za(192.85948,27.12825,V),ze=za(266.40499,-28.93617,V),ke=new V().crossVectors(Me,ze),H=new e.ShaderMaterial({vertexShader:Ol,fragmentShader:Bl,side:e.BackSide,uniforms:{map:{value:J},gc:{value:ze},gy:{value:ke},ngp:{value:Me},uInt:{value:z},uSat:{value:.8},uTexel:{value:new e.Vector2(1/J.image.width,1/J.image.height)}},depthWrite:!1,depthTest:!1,fog:!1});ne=new e.Mesh(new e.SphereGeometry(qo*.99,64,32),H),ne.frustumCulled=!1,ne.renderOrder=-10,ne.name="sky-milkyway",B.add(ne)}}return t.add(B),{group:B,stars:L,milkyWay:ne,update:J=>{B.position.copy(J)},starCount:f,starMaterial:j}}var Gl=`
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
`,Is=e=>`
float ah(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
float ah3(vec3 p){ p = fract(p * 0.3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float an(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(ah(i), ah(i + vec2(1, 0)), f.x), mix(ah(i + vec2(0, 1)), ah(i + vec2(1, 1)), f.x), f.y); }
// fbm with each octave faded to its mean as it nears the pixel footprint (fw = footprint in units of the base octave): no shimmer
${e?`${sr}
// the mip chain fades the finer octaves with the footprint; the base octave fades on the original smoothstep
float afbm(vec2 p, float fw){ return mix(.484, nzFbm(p, fw), 1. - smoothstep(.25, .6, fw)); }`:"float afbm(vec2 p, float fw){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ float k = 1. - smoothstep(.25, .6, fw); v += a * mix(.5, an(p), k); p = p * 2.03 + 17.1; fw *= 2.03; a *= .5; } return v; }"}
`,Tl=e=>`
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
${e?`// both fields, 8 candidates in one loop: k 0..3 the 2600 m scale (2 x 2 cells), 4..7 the 650 m scale. Same terms, same order of sum as the two craters() calls below
float craterSum(vec2 p, float fw){
  float c0 = 0., c1 = 0.;
  for (int k = 0; k < min(8, uRoll); k++) {
    bool big = k < 4; float j = float(big ? k : k - 4), sc = big ? 2600. : 650.;
    vec2 g = p / sc, gi = floor(g), gf = fract(g), o = vec2(gf.x < .5 ? -1. : 0., gf.y < .5 ? -1. : 0.) + vec2(mod(j, 2.), floor(j * .5));
    float v = craterAt(gi, gf, o, sc, big ? .82 : .70);
    if (big) c0 += v; else c1 += v;
  }
  return c0 * (1. - smoothstep(0.3, 0.9, fw / 2600. * 4.)) + c1 * (1. - smoothstep(0.3, 0.9, fw / 650. * 4.));
}
`:`float craters(vec2 p, float sc, float thr, float fw){
  vec2 g = p / sc, gi = floor(g), gf = fract(g), o = vec2(gf.x < .5 ? -1. : 0., gf.y < .5 ? -1. : 0.);
  return (craterAt(gi, gf, o, sc, thr) + craterAt(gi, gf, o + vec2(1., 0.), sc, thr) + craterAt(gi, gf, o + vec2(0., 1.), sc, thr) + craterAt(gi, gf, o + vec2(1., 1.), sc, thr))
    * (1. - smoothstep(0.3, 0.9, fw / sc * 4.));
}
`}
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
  h += ${e?"craterSum(p, fw)":"craters(p, 2600., .82, fw) + craters(p, 650., .70, fw)"};
  // colour: plains butterscotch fines, darker crater floor + dark sand, pale layered delta, bright bedrock on the rim
  vec3 fines = vec3(.62, .38, .22), floorC = vec3(.40, .27, .19), sand = vec3(.17, .12, .10), deltaC = vec3(.70, .50, .34), bed = vec3(.68, .52, .40);
  alb = rn < 0.97 ? floorC : fines;
  alb = mix(alb, fines, smoothstep(0.84, 1.0, rn) * 0.7);
  alb = mix(alb, sand, smoothstep(0.58, 0.78, afbm(p / 2300. + 9., fw / 2300.)) * 0.7 * (1. - fan));
  alb = mix(alb, deltaC * (0.85 + 0.3 * fingers), fan * 0.85);
  alb = mix(alb, bed, smoothstep(0.88, 1.0, rn) * (1. - smoothstep(1.0, 1.08, rn)) * 0.55);
  alb *= 0.82 + 0.36 * n2;
  return h;
}`,Wl="varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",cn=(e,t=e&&ya)=>`
${t?lr:""}${Is(e)}
${Gl}
${Tl(t)}
const float RM = 3389500.;
vec3 sunCol(float se){ float am = 1. / (max(se, 0.) + 0.06); return exp(-vec3(0.05, 0.085, 0.15) * am * 1.6) * smoothstep(-0.04, 0.05, se); }
// aerial perspective: dust scale height ~11 km, ~30 km visibility on the floor
vec2 aerial(float h0, float h1, float dist){ float H = 11000., b = 1. / 26000.; float a = exp(-max(h0, 0.) / H), c = exp(-max(h1, 0.) / H);
  float od = abs(h1 - h0) > 1. ? b * H * abs(a - c) * dist / abs(h1 - h0) : b * a * dist; return vec2(exp(-od), od); }
// lit procedural ground at P (colony coords, height 0), fw = its pixel footprint (fwidth, taken by the caller in uniform flow)
vec3 jezLit(vec3 P, float fw, vec3 S, float amb){
${t?`  vec3 alb = vec3(0.); float e = max(fw * 0.7, 25.), hx = 0., hz = 0., h0 = 0.;
  // the three height samples (x step, z step, centre) are one loop: jezH is the biggest thing in the program, and it is compiled once instead of three times
  for (int i = 0; i < min(3, uRoll); i++) {
    vec3 a; float h = jezH(P.xz + (i == 0 ? vec2(e, 0.) : i == 1 ? vec2(0., e) : vec2(0.)), fw, a);
    if (i == 0) hx = h; else if (i == 1) hz = h; else { h0 = h; alb = a; }
  }
`:`  vec3 alb; float e = max(fw * 0.7, 25.);
  vec3 ax; float hx = jezH(P.xz + vec2(e, 0.), fw, ax), hz = jezH(P.xz + vec2(0., e), fw, ax), h0 = jezH(P.xz, fw, alb);
`}  vec3 n = normalize(vec3(-(hx - h0) / e, 1., -(hz - h0) / e));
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
}`,jl=e=>`
uniform vec3 uSun, uOrigin; uniform float uK, uNight, uT, uAmb, uFogN, uFogF;
varying vec3 vW;
${cn(e)}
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
}`,ql="varying vec2 vS; void main(){ vS = position.xy; gl_Position = vec4(position.xy, 0., 1.); }",Xl=e=>`
uniform float uE, uT, uAsp, uFlow; uniform vec3 uSky, uLit; uniform vec2 uSunS;
varying vec2 vS;
${Is(e)}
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
}`;function Gs({THREE:e,origin:t=new e.Vector3(0,-6e3,0),nz:r=null}={}){let s=e.MathUtils.smoothstep,a=L=>Math.min(1,Math.max(0,L)),c={uSun:{value:new e.Vector3(-.9,.33,-.2).normalize()},uOrigin:{value:t.clone()},uK:{value:1},uNight:{value:0},uT:{value:0},uAmb:{value:1},uFogN:{value:500},uFogF:{value:4200}};r&&(c.tNz={value:r},ya&&(c.uRoll=ir));let z=new e.Mesh(new e.SphereGeometry(6e3,64,32),new e.ShaderMaterial({vertexShader:Wl,fragmentShader:jl(!!r),uniforms:c,side:e.BackSide,depthWrite:!1,depthTest:!1,fog:!1}));z.frustumCulled=!1,z.renderOrder=-20,z.visible=!1,z.name="mars-air-dome";let g={uE:{value:0},uT:{value:0},uAsp:{value:1},uFlow:{value:0},uSky:{value:new e.Color(.9,.6,.38)},uLit:{value:new e.Color(1.2,.8,.5)},uSunS:{value:new e.Vector2(-1,.4)}};r&&(g.tNz={value:r});let F=new e.BufferGeometry;F.setAttribute("position",new e.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let p=new e.Mesh(F,new e.ShaderMaterial({vertexShader:ql,fragmentShader:Xl(!!r),uniforms:g,transparent:!0,depthWrite:!1,depthTest:!1,fog:!1,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor}));p.frustumCulled=!1,p.renderOrder=999,p.visible=!1,p.name="mars-air-veil";let V=new e.Color,B=(L,ne,te,J)=>{let Me=te.y,ze=ne.x*te.x+ne.y*te.y+ne.z*te.z,ke=Math.max(ne.y,0),H=Math.max(ze,0),Se=s(Me,-.1,.12),G=s(Me,-.32,0),ge=s(Math.pow(ke,.42),0,1);L.setRGB(.9+(.34-.9)*ge,.62+(.205-.62)*ge,.4+(.13-.4)*ge);let Z=.68+.55*H**4+.4*H**30;Z*=.38+.62*s(ze,-.7,.7)+(1-(.38+.62*s(ze,-.7,.7)))*s(Me,.08,.45),Z*=.11*G+(1-.11*G)*Se,Z*=.75+.25*s(Me,-.3,.6),L.multiplyScalar(Z);let he=(H**90*2.2+H**16*.45+H**5*.08)*G*(.95+(.3-.95)*Se);L.r+=.3*he+.0022,L.g+=.5*he+.0028,L.b+=.98*he+.0055;let Pe=Math.pow(J,2.6)+(Math.pow(J,.6)-Math.pow(J,2.6))*Math.exp(-ke*7);return L.multiplyScalar(Pe),L},v=new e.Vector3,h=new e.Vector3,f=new e.Vector3,I=(L,ne=c.uSun.value,te=c.uK.value,J=null)=>{L.setRGB(0,0,0);let Me=0;for(let ze=0;ze<8;ze++){let ke=ze/8*Math.PI*2;v.set(Math.cos(ke),.03,Math.sin(ke)).normalize();let H=J?1+Math.max(0,v.x*J.x+v.z*J.z)*2:1;B(V,v,ne,te),L.r+=V.r*H,L.g+=V.g*H,L.b+=V.b*H,Me+=H}return L.multiplyScalar(1/Me)},R=L=>(v.set(0,1,0),B(L,v,c.uSun.value,1),I(V),L.lerp(V,.5)),ce={e:0,flow:0,prevE:0};function se(L,ne={}){L=a(L);let{inCol:te=!1,cam:J=null,t:Me=0,dt:ze=0,alt:ke=0,fog:H=null,sunDir:Se=null,night:G=0}=ne;if(ce.flow+=(ze||0)*.12+Math.abs(L-ce.prevE)*4,ce.prevE=L,ce.e=L,g.uE.value=L,g.uT.value=Me,g.uFlow.value=ce.flow,J&&(g.uAsp.value=J.aspect||1),p.visible=L>.005&&L<.7,Se&&c.uSun.value.copy(Se).normalize(),c.uNight.value=G,c.uT.value=Me,c.uK.value=te?.35+.65*s(L,.3,.52):0,c.uAmb.value=1-.85*G,z.visible=!!te,J&&te&&(z.position.copy(J.position),z.updateMatrixWorld()),I(g.uSky.value,c.uSun.value,1),g.uSky.value.lerp(V.setRGB(.55,.22,.12),1-s(L,.22,.4)),g.uLit.value.copy(g.uSky.value).multiplyScalar(1.9),J&&(h.copy(c.uSun.value).transformDirection(J.matrixWorldInverse),g.uSunS.value.set(h.x,h.y).normalize()),H&&te){J&&J.getWorldDirection(f),I(H.color,c.uSun.value,c.uK.value,J?f:null);let ge=Math.max(0,ke),Z=s(L,.45,1);H.near=500+ge*1.5*(1-Z*.5),H.far=Math.max(4200,(4200+ge*6)*(.55+.45*Z)),c.uFogN.value=H.near,c.uFogF.value=H.far}}return{dome:z,veil:p,entry:se,roots:()=>[p,z],hemi:R,horizon:I,skyAt:B,state:ce,uniforms:{dome:c,veil:g}}}var Pa=`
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
`,cr=`
varying vec3 vP; varying vec2 vUv; varying vec3 vV;
void main(){
  vP = position; vUv = uv;
  mat3 M = mat3(modelMatrix); vec4 w = modelMatrix * vec4(position, 1.);
  vV = transpose(M) * (cameraPosition - w.xyz);           // view vector in object space (meshes only rotate)
  gl_Position = projectionMatrix * viewMatrix * w;
}`,Kl=`
uniform sampler2D tMap, tSpec, tNorm, tLights, tClouds;
uniform vec3 uSun; uniform float uGrow, uCloudOff, uCloudH, uSunI;
varying vec3 vP; varying vec2 vUv; varying vec3 vV;
${Pa}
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
}`,Yl=`
uniform sampler2D tClouds; uniform vec3 uSun; uniform float uSunI; uniform sampler2D tLights; uniform vec4 uHole;
varying vec3 vP; varying vec2 vUv; varying vec3 vV;
${Pa}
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
}`,Ql=`
uniform sampler2D tMap, tNorm; uniform vec3 uSun; uniform float uSunI, uAlbedo, uRelief;
varying vec3 vP; varying vec2 vUv; varying vec3 vV;
${Pa}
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
}`,Zl=`
uniform sampler2D tMap, tNorm; uniform vec3 uSun; uniform float uSunI, uRelief, uDomes, uBump, uR;
varying vec3 vP; varying vec2 vUv; varying vec3 vV;
${Pa}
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
}`,Rl=`
varying vec3 vN; varying vec3 vO;
void main(){ vN = normal; vO = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,Jl=`
uniform vec3 uSun; uniform float uSunI, uA;
varying vec3 vN; varying vec3 vO;
${Pa}
void main(){
  vec3 N = normalize(vN), L = normalize(uSun);
  float n = fbm3(vO * 9.);
  vec3 alb = vec3(0.075, 0.064, 0.056) * (0.8 + 0.4 * n);
  float m0 = max(dot(N, L), 0.);
  vec3 col = alb * m0 * uSunI * 2.2 + alb * 0.02;
  gl_FragColor = vec4(col * uA, uA);
}`,_l=`
varying vec3 vW;
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,Ts=`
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
}`;function Ws({THREE:e,scene:t,renderer:r,toSun:s,EARTH:a,MOON:c,MARS:z,files:g,nz:F=null}){let v=Math.min(8,r.capabilities.getMaxAnisotropy()),h=[],f={moon:[],mars:[]},I={},R=(Y,ae,D,T)=>{let w=new e.DataTexture(new Uint8Array([Y,ae,D,255]),1,1);return w.colorSpace=T?e.SRGBColorSpace:e.NoColorSpace,w.needsUpdate=!0,w},ce=(Y,ae)=>Do(e,Y,{flipY:!0,colorSpace:ae?e.SRGBColorSpace:e.NoColorSpace}).then(D=>(D.anisotropy=v,D.wrapS=e.RepeatWrapping,D.needsUpdate=!0,D),()=>null),se=Y=>{if(Y&&r&&r.initTexture)try{r.initTexture(Y)}catch{}},j=(Y,ae,D,T)=>{let w={value:D},x=g[Y];if(!x)return w;let K=N=>{N&&(se(N),w.value=N)};return T?f[T].push(()=>ce(x,ae).then(N=>({t:N,swap:K}))):h.push(ce(x,ae).then(K)),w},L=()=>new Promise(Y=>typeof requestAnimationFrame=="function"?requestAnimationFrame(()=>Y()):setTimeout(Y,0));function ne(Y){return I[Y]?I[Y]:I[Y]=Promise.all(f[Y].map(ae=>ae())).then(async ae=>{for(let{t:D,swap:T}of ae)D&&(T(D),await L())})}let te=()=>({value:new e.Vector3().copy(s)}),J={tMap:j("earth",!0,R(10,30,70,!0)),tSpec:j("earthSpec",!1,R(255,255,255)),tNorm:j("earthNorm",!1,R(128,128,255)),tLights:j("earthLights",!1,R(0,0,0)),tClouds:j("clouds",!1,R(0,0,0)),uSun:te(),uGrow:{value:.03},uCloudOff:{value:0},uCloudH:{value:.0085},uSunI:{value:3.3}},Me=new e.Mesh(new e.SphereGeometry(10,192,96),new e.ShaderMaterial({vertexShader:cr,fragmentShader:Kl,uniforms:J}));Me.position.copy(a),t.add(Me);let ze={tClouds:J.tClouds,tLights:J.tLights,uSun:te(),uSunI:J.uSunI,uHole:{value:new e.Vector4(0,1,0,0)}},ke=new e.Mesh(new e.SphereGeometry(10*1.0085,160,80),new e.ShaderMaterial({vertexShader:cr,fragmentShader:Yl,uniforms:ze,transparent:!0,depthWrite:!1}));ke.position.copy(a),ke.renderOrder=1,t.add(ke);let H={tMap:j("moon",!0,R(150,150,150,!0),"moon"),tNorm:j("moonNorm",!1,R(128,128,255),"moon"),uSun:te(),uSunI:{value:3.3},uAlbedo:{value:.3},uRelief:{value:1.35}},Se=new e.Mesh(new e.SphereGeometry(2.7,128,64),new e.ShaderMaterial({vertexShader:cr,fragmentShader:Ql,uniforms:H}));Se.position.copy(c),t.add(Se);let G={tMap:j("mars",!0,R(150,70,40,!0),"mars"),tNorm:j("marsNorm",!1,R(128,128,255),"mars"),uSun:te(),uSunI:{value:2.2},uRelief:{value:1.25},uDomes:{value:1}};G.uBump={value:11},G.uR={value:6};let ge=new e.Mesh(new e.SphereGeometry(6*1.015,192,96),new e.ShaderMaterial({vertexShader:cr,fragmentShader:Zl,uniforms:G,transparent:!0,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor}));ge.position.copy(z),t.add(ge),ge.renderOrder=1;let Z=null;{let Y=new e.IcosahedronGeometry(1,4),ae=Y.attributes.position,D=new e.Vector3,T=(ve,at,ct)=>{let $e=Math.sin(ve*12.9898+at*78.233+ct*37.719)*43758.5453;return $e-Math.floor($e)};for(let ve=0;ve<ae.count;ve++){D.fromBufferAttribute(ae,ve);let at=1+.1*Math.sin(D.x*3.1+1)*Math.cos(D.y*2.3)+.06*Math.sin(D.z*5.3+D.x*2);at-=.22*Math.exp(-D.distanceToSquared({x:.85,y:.25,z:.46})/.09),at-=.05*T(Math.round(D.x*6),Math.round(D.y*6),Math.round(D.z*6)),D.multiplyScalar(at),D.x*=1.25,D.z*=.88,ae.setXYZ(ve,D.x,D.y,D.z)}Y.computeVertexNormals();let w={uSun:{value:new e.Vector3(1,0,0)},uSunI:G.uSunI,uA:{value:1}};Z=new e.Mesh(Y,new e.ShaderMaterial({vertexShader:Rl,fragmentShader:Jl,uniforms:w,transparent:!0,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor})),Z.frustumCulled=!1,Z.renderOrder=1,Z.matrixAutoUpdate=!1,ge.add(Z);let x=new e.Vector3(30,10,38).normalize(),K=new e.Vector3(0,1,0).addScaledVector(x,-x.y).normalize(),N=new e.Vector3().crossVectors(K,x),E=K.clone().multiplyScalar(.85).addScaledVector(N,.55).normalize(),$=new e.Quaternion,xe=new e.Vector3,De=new e.Vector3,le=new e.Euler,Le=new e.Quaternion;Z.alpha=1,Z.size=.12,Z.orbit=1.75*6,Z.phase=null,Z.onBeforeRender=(ve,at,ct)=>{let $e=Z.phase??.3+.18*Math.sin(he*.011);De.copy(E).multiplyScalar(Math.cos($e)).addScaledVector(x,Math.sin($e)).multiplyScalar(Z.orbit).add(ge.position),le.set(.3,he*.05,.2),$.setFromEuler(le),Z.matrixWorld.compose(De,$,xe.setScalar(Z.size)),Le.copy($).invert(),w.uSun.value.copy(G.uSun.value).applyQuaternion(ge.quaternion).applyQuaternion(Le);let wt=ct.position.distanceTo(ge.position);w.uA.value=Z.alpha*e.MathUtils.smoothstep(wt,13,20)}}let he=0,Pe=(Y,ae,D)=>{let T={uCenter:{value:Y.clone()},uSun:{value:new e.Vector3().copy(s)},uRp:{value:ae},uRa:{value:ae*D.top},uBetaR:{value:new e.Vector3(...D.bR).divideScalar(ae)},uBetaM:{value:new e.Vector3(...D.bM).divideScalar(ae)},uBetaMe:{value:new e.Vector3(...D.bMe).divideScalar(ae)},uG:{value:new e.Vector3(...D.g)},uSunCol:{value:new e.Vector3(...D.sun)},uHr:{value:D.Hr*ae},uHm:{value:D.Hm*ae},uK:{value:D.k}},w=new e.Mesh(new e.SphereGeometry(ae*D.top,128,64),new e.ShaderMaterial({vertexShader:_l,fragmentShader:D.frag||Ts,uniforms:T,transparent:!0,depthWrite:!1,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor}));return w.position.copy(Y),w.renderOrder=2,t.add(w),w},Ze=Pe(a,10,{top:1.1,Hr:.0085,Hm:.0034,bR:[8,19,48],bM:[24,24,24],bMe:[27,27,27],g:[.8,.8,.8],sun:[1,.97,.92],k:15}),Ge=Pe(z,6,{top:1.07,Hr:.0075,Hm:.012,bR:[3,7,18],bM:[5,3.4,1.8],bMe:[6,5,4.4],g:[.55,.72,.9],sun:[1,.95,.88],k:12,frag:Ts.replace("clamp(1. - tr, 0., 1.) * 0.85","clamp(1. - tr, 0., 1.) * 0.25")}),Ve=[Ze,Ge],we=new e.Quaternion,Ke=new e.Vector3,Fe=(Y,ae)=>{we.copy(Y.quaternion).invert(),ae.value.copy(s).applyQuaternion(we)},We=.012,me=.0158,X=new e.Quaternion,b=new e.Vector3;function O({t:Y=0,intro:ae=1,camPos:D,spin:T=0,hole:w}={}){if(Me.rotation.y=T+Y*We,ke.rotation.y=T+Y*me,w&&(ke.updateMatrixWorld(),X.copy(ke.quaternion).invert(),b.copy(w).applyQuaternion(X),ze.uHole.value.set(b.x,b.y,b.z,1)),Se.rotation.y=Y*.01,ge.rotation.y=Y*.02,he=Y,Fe(Me,J.uSun),Fe(ke,ze.uSun),Fe(Se,H.uSun),Fe(ge,G.uSun),J.uCloudOff.value=(Me.rotation.y-ke.rotation.y)/(2*Math.PI),J.uGrow.value=.03+.97*ae,D)for(let x of Ve){let N=Ke.copy(D).sub(x.position).length()<x.material.uniforms.uRa.value*1.002?e.BackSide:e.FrontSide;x.material.side!==N&&(x.material.side=N,x.material.needsUpdate=!0)}}let A=null;A=Gs({THREE:e,nz:F}),t.add(A.dome,A.veil);let W=A?(Y,ae)=>A.entry(Y,ae):void 0;for(let Y of[Me,ke,ge,Ze,Ge])Y.material.userData.ffRoll=!0;return{earth:Me,moon:Se,mars:ge,clouds:ke,earthAtmo:Ze,marsAtmo:Ge,phobos:Z,air:A,entry:W,entryRoots:A?A.roots:void 0,ready:Promise.all(h),loadDeferred:ne,update:O}}var Nt=e=>Math.min(1,Math.max(0,e)),pt=(e,t,r)=>e<=t?0:e>=r?1:(e=(e-t)/(r-t),e*e*(3-2*e)),co=e=>1-Math.pow(1-Nt(e),3),Rt=e=>e*e*e*(e*(e*6-15)+10),gt=(e,t,r)=>e+(t-e)*r;function Mo(e,t,r,s){let a=e.length,c=[],z=[],g=new Array(a);if(a===2){let p=(t[1]-t[0])/(e[1]-e[0]||1);return V=>V>=e[1]?t[1]:t[0]+p*(V-e[0])}for(let p=0;p<a-1;p++)c[p]=e[p+1]-e[p],z[p]=(t[p+1]-t[p])/c[p];for(let p=1;p<a-1;p++)if(z[p-1]*z[p]<=0)g[p]=0;else{let V=2*c[p]+c[p-1],B=c[p]+2*c[p-1];g[p]=(V+B)/(V/z[p-1]+B/z[p])}let F=(p,V,B,v)=>{let h=((2*p+V)*B-p*v)/(p+V);return Math.sign(h)!==Math.sign(B)?h=0:Math.sign(B)!==Math.sign(v)&&Math.abs(h)>3*Math.abs(B)&&(h=3*B),h};return g[0]=r!==void 0?r*z[0]:F(c[0],c[1],z[0],z[1]),g[a-1]=s!==void 0?s*z[a-2]:F(c[a-2],c[a-3],z[a-2],z[a-3]),p=>{if(p<=e[0])return t[0]+g[0]*(p-e[0]);if(p>=e[a-1])return t[a-1];let V=0;for(;p>e[V+1];)V++;let B=(p-e[V])/c[V],v=B*B,h=v*B;return(2*h-3*v+1)*t[V]+(h-2*v+B)*c[V]*g[V]+(-2*h+3*v)*t[V+1]+(h-v)*c[V]*g[V+1]}}function un(e,t,r){let s=e.length,a=[],c=[],z=r?r.slice():new Array(s).fill(null);for(let g=0;g<s-1;g++)a[g]=e[g+1]-e[g],c[g]=(t[g+1]-t[g])/a[g];for(let g=0;g<s;g++)if(z[g]==null){if(g===0||g===s-1){z[g]=0;continue}if(c[g-1]*c[g]<=0)z[g]=0;else{let F=2*a[g]+a[g-1],p=a[g]+2*a[g-1];z[g]=(F+p)/(F/c[g-1]+p/c[g])}}return g=>{if(g<=e[0])return t[0];if(g>=e[s-1])return t[s-1];let F=0;for(;g>e[F+1];)F++;let p=(g-e[F])/a[F],V=p*p,B=V*p;return(2*B-3*V+1)*t[F]+(B-2*V+p)*a[F]*z[F]+(-2*B+3*V)*t[F+1]+(B-V)*a[F]*z[F+1]}}function ur(e){return Mo(e.map(t=>t[0]),e.map(t=>t[1]))}function fn(e,t,r,s){e.arcLengthDivisions=Math.max(e.arcLengthDivisions,4e3),e.needsUpdate=!0;let a=e.getLengths(),c=t.length,z=a[a.length-1],g=p=>{let V=p*(a.length-1),B=Math.floor(V);return B>=a.length-1?z:a[B]+(a[B+1]-a[B])*(V-B)},F=Mo(t,t.map((p,V)=>g(V/(c-1))),r,s);return p=>e.getUtoTmapping(0,Math.min(z,Math.max(0,F(p))))}function fr(e,t,r,s,a,c){let z=e.shadow.camera,g=e.shadow.mapSize,F=(z.right-z.left)/g.x,p=(z.top-z.bottom)/g.y;a.set(0,1,0).cross(r).normalize(),c.copy(r).cross(a);let V=t.dot(a),B=t.dot(c);e.target.position.copy(t).addScaledVector(a,Math.round(V/F)*F-V).addScaledVector(c,Math.round(B/p)*p-B),e.position.copy(e.target.position).addScaledVector(r,s)}function js({THREE:e,SITE_ROT:t,AUS:r,U_PER_M:s,C0:a,L0:c,spaceCam:z}){let f=Math.log(65e4),I=Math.log(a.distanceTo(r)/s),R=f,ce=r.clone().normalize(),se=ce.clone().negate(),j=a.clone().sub(r).normalize(),L=a.distanceTo(r),ne=()=>new e.Vector3,te=new e.Quaternion,J=new e.Quaternion,Me=ne(),ze=ne(),ke=ne(),H=ne(),Se=ne(),G=ne(),ge=ne(),Z=ne(),he={},Pe=null,Ze=null,Ge=null,Ve=null,we=(We,me,X,b)=>{for(let O=0;O<60;O++){let A=(X+b)/2;We(A)<me?X=A:b=A}return(X+b)/2};function Ke(We){Ve=We;let{yA:me,yT:X,yX:b,yE:O,S:A}=Ve,W=.5,Y=(-3*A(O)+4*A(O+W)-A(O+2*W))/(2*W);z(-1,Me,H),z(A(O+W),ze,H),z(A(O+2*W),ke,H);let ae=Me.clone().multiplyScalar(-3).addScaledVector(ze,4).addScaledVector(ke,-1).divideScalar(2*W),D=ae.dot(j),T=Math.max(D,1e-6);he.dSdy=Y,he.v0=ae.length(),he.r0=D,he.r=T;let w=b+.46*(O-b),x=b+.64*(O-b),K=b+.82*(O-b),N=T/L,E=.4/(O-K);Pe=Mo([me,X,b,w,x,K,O],[125,170,290,4e4].map(Math.log).concat(I-1.4,I-.4,I),.7,N/E),he.yH=we(Pe,f,me,O),Z.copy(ae).addScaledVector(j,-D),G.copy(Z).multiplyScalar((O-he.yH)/L);let $=xe=>we(Pe,Math.log(xe),me,O);Ze=Mo([me,X,b,$(1600),$(7e3),$(4e4)],[7.9,10.2,13.4,17.9,18.95,19.6],void 0,0),Ge=Mo([me,X,b,$(1600),$(3e4)],[0,.3,.52,.8,1],void 0,0),Object.assign(he,{yA:me,yT:X,yX:b,yM:w,yE:O,LAMH:f,LAM1:I,lamA:Pe(me),yNight:$(4e4),yG1:$(3e4)})}function Fe(We,me){let{yA:X,yE:b}=Ve,O=Math.min(Math.max(We,X),b),A=Pe(O),W=Math.exp(A);if(me.lam=A,me.s=Nt((We-X)/(b-X)),me.fov=38,me.hour=Ze(O),me.g=Math.min(1,Ge(O)),O<he.yH){let T=Rt(Nt((A-he.lamA)/(R-he.lamA))),w=e.MathUtils.lerp(-.08+.16*(O-X)/(b-X),t,T),x=e.MathUtils.degToRad(56+34*T);return me.look.set(0,0,-10*(1-T)),me.pos.set(Math.sin(w)*Math.cos(x),Math.sin(x),Math.cos(w)*Math.cos(x)).multiplyScalar(W).add(me.look),me.up.set(-Math.sin(w),0,-Math.cos(w)),me.world="site",me.dist=me.pos.length(),me.upk=T,me}let Y=Nt((O-he.yH)/(b-he.yH)),ae=Y*Y,D=ae*Y;return Se.copy(ce).multiplyScalar(2*D-3*ae+1).addScaledVector(j,3*ae-2*D).addScaledVector(G,D-ae).normalize(),me.pos.copy(r).addScaledVector(Se,W*s),ge.copy(c).sub(me.pos).normalize(),te.setFromUnitVectors(se,ge),J.identity().slerp(te,Rt(Math.min(1,Y*1.1))),me.look.copy(se).applyQuaternion(J).multiplyScalar(W*s).add(me.pos),me.up.set(0,1,0),me.world="globe",me.dist=W,me.upk=1,me}return{layout:Ke,at:Fe,k:he,LAMH:f,LAM1:I}}var hr=30.250453*Math.PI/180,hn=-13*Math.PI/180;function vr(e,t={}){let r=(e-13.1)*15*Math.PI/180,s=Math.sin(hr)*Math.sin(hn)+Math.cos(hr)*Math.cos(hn)*Math.cos(r),a=Math.asin(s),c=Math.atan2(-Math.sin(r),Math.tan(hn)*Math.cos(hr)-Math.sin(hr)*Math.cos(r));return t.sinE=s,t.el=a,t.az=c,t.x=Math.cos(a)*Math.sin(c),t.y=s,t.z=-Math.cos(a)*Math.cos(c),t}var Hl=.79,dr=(e,t,r)=>{let s=Math.min(1,Math.max(0,(e-t)/(r-t)));return s*s*(3-2*s)},mr=Math.log;function qs(e,t){let r=1+.3*(1-dr(e,.02,.45)),s=dr(-e,-.02,.12),a=1-.78*dr(t,mr(2e3),mr(4e4))*s,c=1+.66*Math.exp(-(((e-.0115)/(e>.0115?.016:.0135))**2)),z=1.05*r*a*c;return z+(Hl-z)*dr(t,mr(2e6),mr(9e6))}var ta=e=>{let t=(e%1009+1009)%1009;return(t*t*7+t*31+13)%1009/1009},Gt=(e,t,r)=>{let s=Math.min(1,Math.max(0,(e-t)/(r-t)));return s*s*(3-2*s)},pr=(e,t,r)=>e+(t-e)*r;var El=Math.PI/2,$l=1.9,Xs=.25,La=4.5,dn=12,Ks=1.2,aa=(()=>{let e=[],t=0,r=0,s=(h,f,I,R,ce)=>{let se=Math.max(1,Math.round(Math.hypot(I-h,R-f)/Xs));for(let j=0;j<se;j++)e.push(h+(I-h)*j/se,f+(R-f)*j/se,ce)},a=(h,f,I,R,ce,se)=>{let j=Math.max(1,Math.round(Math.abs(ce-R)*I/Xs));for(let L=0;L<j;L++){let ne=R+(ce-R)*L/j;e.push(h+Math.cos(ne)*I,f+Math.sin(ne)*I,se)}};s(86,-420,86,-35,dn),a(78,-35,8,0,Math.PI/2,La),t=e.length/3,s(78,-27,-40,-27,La),a(-40,0,27,-Math.PI/2,-1.5*Math.PI,La),r=e.length/3,s(-40,27,78,27,La),a(78,35,8,-Math.PI/2,0,La),s(86,35,86,420,dn),e.push(86,420,dn);let c=e.length/3,z=new Float64Array(c),g=new Float64Array(c),F=new Float64Array(c),p=new Float64Array(c),V=new Float64Array(c),B=new Float64Array(c),v=new Float64Array(c);for(let h=0;h<c;h++)z[h]=e[h*3],g[h]=e[h*3+1],F[h]=e[h*3+2],h&&(p[h]=p[h-1]+Math.hypot(z[h]-z[h-1],g[h]-g[h-1]));for(let h=1;h<c;h++)F[h]=Math.min(F[h],Math.sqrt(F[h-1]**2+2*Ks*(p[h]-p[h-1])));for(let h=c-2;h>=0;h--)F[h]=Math.min(F[h],Math.sqrt(F[h+1]**2+2*Ks*(p[h+1]-p[h])));for(let h=1;h<c;h++)V[h]=V[h-1]+2*(p[h]-p[h-1])/(F[h]+F[h-1]);for(let h=0;h<c;h++){let f=Math.max(0,h-1),I=Math.min(c-1,h+1),R=Math.hypot(z[I]-z[f],g[I]-g[f]);B[h]=(z[I]-z[f])/R,v[h]=(g[I]-g[f])/R}return{n:c,X:z,Z:g,V:F,S:p,T:V,HX:B,HZ:v,sN:p[t],sS:p[r],len:p[c-1],T_DRIVE:V[c-1]}})(),ra=2,Xo=66,gr=Xo+2*ra,Es=aa.T_DRIVE+gr,xr=Es/4;gr>xr+14&&gr<2*xr-6||console.warn("yard.js: truck timetable out of its window",{DW:gr,HW:xr});var Ys=e=>{let t=aa,r=0,s=t.n-1;for(e=Math.min(t.len,Math.max(0,e));s-r>1;){let c=r+s>>1;t.S[c]<=e?r=c:s=c}let a=(e-t.S[r])/(t.S[s]-t.S[r]);return t.T[r]+(t.T[s]-t.T[r])*a},$s=0,vn=0,ec=e=>{let t=aa,r=0,s=t.n-1;for(e=Math.min(t.T_DRIVE,Math.max(0,e));s-r>1;){let a=r+s>>1;t.T[a]<=e?r=a:s=a}return $s=r,vn=(e-t.T[r])/(t.T[s]-t.T[r]),t.S[r]+(t.S[s]-t.S[r])*vn};function tc(e,t){let r=ra,s=e-(t-r);if(s<0)return e;if(s<2*r)return t-r+s-s*s/(4*r);let a=e-(t+r+Xo);return a<0?t:a<2*r?t+a*a/(4*r):e-Xo-2*r}var oc=(e,t)=>{let r=ra,s=e-(t-r);if(s<0)return 1;if(s<2*r)return 1-s/(2*r);let a=e-(t+r+Xo);return a<0?0:a<2*r?a/(2*r):1},ei=(e,t)=>(e%t+t)%t,wr=(e,t,r)=>{let s=(e-t)/(r-t);return s<=0||s>=1?0:6*s*(1-s)/(r-t)},ac=2.2,rc=3,Qs=1.2,br=(e,t)=>{let r=e.length,s=2*r-2,a=ei(t,s);return e[a<r?a:s-a]},Zs=(e,t,r)=>Math.atan2(-(br(e,t)-br(e,t+1)),r);function mn(e,t,r,s,a){let c=s-r,z=t[1]-t[0],g=c/ac,F=Math.hypot(c,z)/rc,p=g+F,V=Math.floor(e/p),B=e-V*p,v=br(t,V),h=br(t,V+1);if(B<g){let f=B/g;a.x=r+c*Gt(f,0,1),a.z=v,a.yaw=Zs(t,V-1,c)*(1-Gt(B,0,Qs)),a.v=c*wr(f,0,1)/g}else{let f=(B-g)/F,I=Gt(f,0,1);a.x=s-c*I,a.z=v+(h-v)*I,a.yaw=Zs(t,V,c)*Gt(B-g,0,Qs),a.v=Math.hypot(c,z)*wr(f,0,1)/F}}var nc=[-14,-7,0,7,14],sc=[-14.5,-9.5,-4.5],ic=[27,32,37],Rs=.45,lc=.09,cc=[[0,3,-9.5],[0,3,9.5],[4,3,-12],[-2,1.5,9.5],[0,3,-9.5],[-2,3,11],[0,3,-9.5],[0,3,9.5]],oa=.5,Js=.6,uc=2,fc=1,hc=.6,_s=.35,dc=.3,oo=10,mc=24,Hs=[.06,.07,.1,.3,.404,.42,.44,.455,.46,.484,.512,.54,.568,.596,.624,.652,.69,.72,.8,.85,.86,.95],vc=8e-4,pc=.0025,na=[[-60,-42],[60,-42],[-60,42],[20,33]];function ti(){let e=[0,1].map(()=>({on:!1,x:0,y:0,z:0,ph:0,sw:0,slew:0,boom:0,stick:0,load:!1,bayTruck:-1})),t=[0,1,2,3].map(()=>({on:!1,x:0,z:0,yaw:0,load:!1,fill:0,v:0,bay:!1})),r=[0,1].map(()=>({x:0,z:-29})),s={ex:e,tr:t,mix:r,dz:{on:!1,x:0,y:0,z:0,yaw:0,v:0},pump:{on:!1,bx:0,z:-29,C:[0,0,0]},crane:{slew:0,tr:0,drop:0},digOn:!1,xf:0,bay:0,pouring:!1,craneOn:!1,up:0,trucksOn:!1},a=new Float64Array(mc*oo),c=new Float64Array(220),z=0,g=0,F=(X,b,O)=>{let A=z++*oo;a[A]=1,a[A+1]=X,a[A+2]=b,a[A+8]=a[A+9]=O},p=(X,b,O,A,W,Y,ae,D=0)=>{let T=z++*oo;a[T]=2,a[T+1]=X,a[T+2]=b,a[T+3]=Math.cos(O),a[T+4]=-Math.sin(O),a[T+5]=A+ae+D,a[T+6]=W+ae+D,a[T+7]=Y+ae,a[T+9]=Math.hypot(Math.max(a[T+5],a[T+6]),a[T+7])},V=(X,b,O,A,W,Y,ae,D)=>{p(X,b,O,A,W,Y,ae),a[(z-1)*oo+5]+=D,a[(z-1)*oo+9]=Math.hypot(Math.max(a[(z-1)*oo+5],a[(z-1)*oo+6]),a[(z-1)*oo+7])},B=[new Float64Array(5),new Float64Array(5)];function v(X){let b=aa.sN+78,O=aa.sS- -40,A=B[0];A[0]=b-(X-1.64),A[2]=b-(X+15.5),A[1]=A[2]-22,A[3]=b-(X-15.5),A[4]=A[3]+22,A=B[1],A[0]=O+X+1.64,A[2]=O+X-15.5,A[1]=A[2]-22,A[3]=O+X+15.5,A[4]=A[3]+22}let h=(X,b)=>ei(b-X*xr,Es);function f(X,b,O){if(!s.trucksOn)return-1;for(let A=X;A<4;A+=2){let W=h(A,b);if(W>=O+ra+.2&&W+7<=O+ra+Xo-.2)return A}return-1}let I=X=>X*.37;function R(X,b){let O=b>.06&&b<.42,A=-32+Gt(b,.07,.36)*76;s.digOn=O,s.xf=A,z=0,s.trucksOn=b>.07&&b<.42,p(52,-45,0,9.15,9.15,3.6,oa),p(62,44,0,3.1,3.1,1.2,oa);for(let N=0;N<na.length;N++)F(na[N][0],na[N][1],2.7+oa);let W=Gt(b,.4,.47);s.up=W,s.craneOn=W>.01,s.craneOn&&p(-4,4,0,3,3,3,oa);let Y=Math.min(7,Math.max(0,Math.floor((b-.47)/.028+.5))),ae=b>.455&&b<.69;if(s.bay=Y,s.pouring=ae,s.pump.on=ae,ae){let N=-32+Math.floor(Y/2)*16+8,E=cc[Y];s.pump.bx=N;let $=s.pump.C;$[0]=N+E[0]+Math.sin(X*Rs)*E[1],$[1]=-4+3.5,$[2]=E[2]+Math.cos(X*Rs*.8)*2,p(N,-29,0,6.5,6.38,4.9,oa);for(let xe=0;xe<2;xe++)r[xe].x=N+12+xe*11,r[xe].z=-29,p(r[xe].x,-29,0,5.05,5.04,1.43,oa)}{let N=X*lc,E=s.crane;E.slew=-Math.PI/2+.5*(Math.sin(N)*.7+Math.sin(N*2.3)*.3),E.tr=12+(Math.sin(X*.13)*.5+.5)*36,E.drop=10+(Math.sin(X*.21)*.5+.5)*20}let D=Math.min(26,Math.max(-28,A-6));v(D);let T=Ys(B[0][0]),w=Ys(B[1][0]);for(let N=0;N<2;N++){let E=e[N],$=N===1&&b>.8,xe=X/7+I(N),De=Math.floor(xe),le=xe-De;E.on=O||N===1&&b>.8&&b<.95,E.ph=le,E.sw=Gt(le,.35,.55)*(1-Gt(le,.7,.95)),E.x=$?41:D,E.y=$?-1:-4*Gt(b,.07,.12),E.z=N?13:-13;let Le=$?-1:f(N,(De-I(N))*7,N?w:T),ve=E.sw,at=N?-1:1;E.load=Le>=0,E.bayTruck=-1;let ct=.35-Gt(le,0,.3)*.55,$e=1.05+Gt(le,.05,.33)*.9;if(E.load){let wt=Gt(ve,0,.4);E.slew=ve*at*El,E.boom=pr(ct,1,wt),E.stick=-pr($e,.6-Gt(le,.55,.68)*.25,wt)}else E.slew=-ve*at*$l,E.boom=pr(ct,.62,ve),E.stick=-pr($e,.9-Gt(le,.55,.68)*.5,ve);E.on&&F(E.x,E.z,12)}g=z;for(let N=0;N<4;N++){let E=t[N],$=B[N%2],xe=N%2?w:T,De=h(N,X),le=tc(De,xe),Le=ec(le),ve=aa,at=$s,ct=Math.min(ve.n-1,at+1),$e=vn;E.on=s.trucksOn;let wt=5.5*Gt(Le,$[1],$[2])*(1-Gt(Le,$[3],$[4])),zt=5.5*(wr(Le,$[1],$[2])*(1-Gt(Le,$[3],$[4]))-Gt(Le,$[1],$[2])*wr(Le,$[3],$[4])),Ct=ve.HX[at]+(ve.HX[ct]-ve.HX[at])*$e,Vt=ve.HZ[at]+(ve.HZ[ct]-ve.HZ[at])*$e,Tt=Math.hypot(Ct,Vt)||1,Lt=Vt/Tt,ie=-Ct/Tt;E.x=ve.X[at]+(ve.X[ct]-ve.X[at])*$e+Lt*wt,E.z=ve.Z[at]+(ve.Z[ct]-ve.Z[at])*$e+ie*wt,E.yaw=Math.atan2(-(Vt/Tt+ie*zt),Ct/Tt+Lt*zt),E.v=(ve.V[at]+(ve.V[ct]-ve.V[at])*$e)*oc(De,xe),E.bay=wt>.01;let de=xe+ra,He=de+Xo;if(De<de)E.fill=0;else if(De>He)E.fill=1;else{let et=N%2,ut=I(et),tt=X-(De-de),l=Math.ceil((tt+.2)/7+ut),C=Math.floor((tt+Xo-.2)/7+ut)-1,M=Math.floor(X/7+ut-.62);E.fill=C>=l?Math.min(1,Math.max(0,(M-l+1)/(C-l+1))):1}E.load=E.fill>.01,E.bay&&e[N%2].on&&(e[N%2].bayTruck=N),E.on&&V(E.x,E.z,E.yaw,4.95,4.84,1.43,Js,fc*E.v+1.5)}let x=s.dz,K=!0;b<.1?(mn(X,nc,-3,27,x),x.y=0):b>.3&&b<.44?(mn(X,sc,-26,9,x),x.y=-4):b>.86?(mn(X,ic,-42,6,x),x.y=0):(K=!1,x.x=x.z=x.v=x.y=x.yaw=0),x.on=K,K&&p(x.x,x.z,x.yaw,2.92,2.45,1.76,Js,uc*x.v+2)}function ce(X,b,O){let A=X*oo,W=b-a[A+1],Y=O-a[A+2];if(a[A]===1)return Math.hypot(W,Y)-a[A+8];let ae=a[A+3],D=a[A+4],T=W*ae+Y*D,w=Y*ae-W*D,x=Math.max(-a[A+6]-T,T-a[A+5]),K=Math.abs(w)-a[A+7];return Math.hypot(Math.max(x,0),Math.max(K,0))+Math.min(Math.max(x,K),0)}let se=(X,b,O,A)=>{let W=X*oo,Y=a[W+9]+A;return Math.abs(b-a[W+1])<Y&&Math.abs(O-a[W+2])<Y},j=0,L=0;function ne(X,b){let O=X*oo,A=j-a[O+1],W=L-a[O+2];if(a[O]===1){let $=Math.hypot(A,W),xe=$>1e-6?(a[O+8]+b)/$:0;j=a[O+1]+($>1e-6?A*xe:a[O+8]+b),L=a[O+2]+W*xe;return}let Y=a[O+3],ae=a[O+4],D=a[O+5],T=a[O+6],w=a[O+7],x=A*Y+W*ae,K=W*Y-A*ae,N,E;if(x<-T||x>D||Math.abs(K)>w){let $=Math.min(D,Math.max(-T,x)),xe=Math.min(w,Math.max(-w,K)),De=Math.hypot(x-$,K-xe)||1;N=$+(x-$)/De*b,E=xe+(K-xe)/De*b}else{let $=D-x,xe=x+T,De=w-K,le=K+w,Le=Math.min($,xe,De,le);N=x,E=K,Le===$?N=D+b:Le===xe?N=-T-b:Le===De?E=w+b:E=-w-b}j=a[O+1]+N*Y-E*ae,L=a[O+2]+N*ae+E*Y}function te(X){for(let b=0;b<4;b++){let O=!1;for(let A=0;A<g;A++)se(A,j,L,X)&&ce(A,j,L)<X&&(ne(A,X),O=!0);if(!O)break}}function J(X){for(let b=0;b<6;b++){let O=!1;for(let A=0;A<z;A++)se(A,j,L,X)&&ce(A,j,L)<X&&(ne(A,X),O=!0);if(!O)break}}let Me=new Float64Array(5),ze=new Float64Array(5),ke=46,H=-33.25;function Se(X,b,O,A){let W=ta(X*31+b*7),Y=ta(X*17+b*3+5),ae,D,T=0,w=ta(X*29+b*11)*6.2832;if(X<26&&O>.44&&O<.72){let x=Math.min(7,s.bay+(X%3===0?1:0));ae=-32+Math.floor(x/2)*16+2+W*12,D=(x%2?2:-17)+Y*15,T=-4}else if(X<26&&O>=.72){let x=((X*7+b)%78+78)%78;x>39&&(x=78-x);let K=Math.floor(x/5),N=K%2?4-x%5:x%5;ae=-28+K*8+(W-.5)*3,D=-16+N*8+(Y-.5)*3,T=-4+(O>.85&&ae<0?3.75:0)}else if(X<34&&s.digOn){let x=e[X%2?0:1],K=(x.z<0?1:-1)*(.05+W*.55),N=12+1.5+Y*3.5;ae=x.x+Math.cos(K)*N,D=x.z+Math.sin(K)*N,w=Math.atan2(-(x.z-D),x.x-ae)}else ae=ke+(ta(X*5+9)-.5)*13+(W-.5)*12+6.5,D=H+(Y-.5)*6.5;j=ae,L=D,te(hc),A[0]=j,A[1]=T,A[2]=L,A[3]=w}let G=X=>X-Math.round(X/6.2832)*6.2832;function ge(X){let b=1;for(let O=0;O<Hs.length;O++)b=Math.min(b,Gt(Math.abs(X-Hs[O]),vc,pc));return b}let Z=new Float64Array(12),he=new Float64Array(12),Pe=new Float64Array(12),Ze=new Float64Array(8),Ge=new Float64Array(8),Ve=new Uint8Array(8),we=new Uint8Array(8),Ke=2;function Fe(X,b,O,A,W,Y){let ae=X*oo,D=a[ae+9]+Y,T=a[ae+1],w=a[ae+2];if(Math.max(b,A)<T-D||Math.min(b,A)>T+D||Math.max(O,W)<w-D||Math.min(O,W)>w+D)return!1;let x=Math.min(160,Math.ceil(Math.hypot(A-b,W-O)*4));for(let K=0;K<=x;K++)if(ce(X,b+(A-b)*K/x,O+(W-O)*K/x)<Y)return!0;return!1}function We(X,b,O,A){Ke=2,Z[0]=X,he[0]=b,Z[1]=O,he[1]=A;for(let W=0;W<g;W++){if(!Fe(W,X,b,O,A,.45))continue;let Y=W*oo,ae=a[Y+1],D=a[Y+2],T=((a[Y]===1?a[Y+8]:Math.hypot(Math.max(a[Y+5],a[Y+6]),a[Y+7]))+1)/.9239,w=2*T*.3827;for(let De=0;De<8;De++){let le=De*.7854+.3927;Ze[De]=ae+Math.cos(le)*T,Ge[De]=D+Math.sin(le)*T,Ve[De]=Fe(W,X,b,Ze[De],Ge[De],.45)?0:1,we[De]=Fe(W,Ze[De],Ge[De],O,A,.45)?0:1}let x=1e9,K=-1,N=0,E=1;for(let De=0;De<8;De++)if(Ve[De]){for(let le=0;le<8;le++)if(we[le])for(let Le=-1;Le<=1;Le+=2){let ve=Le>0?(le-De+8)%8:(De-le+8)%8,at=Math.hypot(Ze[De]-X,Ge[De]-b)+ve*w+Math.hypot(O-Ze[le],A-Ge[le]);at<x&&(x=at,K=De,N=le,E=Le)}}if(K<0)return;let $=1,xe=K;for(Z[0]=X,he[0]=b;Z[$]=Ze[xe],he[$]=Ge[xe],$++,xe!==N;)xe=(xe+E+8)%8;Z[$]=O,he[$]=A,Ke=$+1;return}}function me(X,b){let O=ge(b);for(let A=0;A<44;A++){let W=6+6*ta(A*13+3),Y=ta(A*7+1),ae=Math.floor(X/W+Y),D=(X/W+Y-ae)*W;Se(A,ae-1,b,Me),Se(A,ae,b,ze),We(Me[0],Me[2],ze[0],ze[2]),Pe[0]=0;for(let $e=1;$e<Ke;$e++)Pe[$e]=Pe[$e-1]+Math.hypot(Z[$e]-Z[$e-1],he[$e]-he[$e-1]);let T=ze[1]-Me[1],w=Math.hypot(Pe[Ke-1],T),x=Math.min(5,Math.max(1.3,w/(.7*W))),K=w>.02?Math.min(w/x,.95*W):0,N=K>0?Math.min(1,D/K):1,E=N*Pe[Ke-1],$=1;for(;$<Ke-1&&Pe[$]<E;)$++;let xe=Pe[$]-Pe[$-1],De=xe>1e-9?(E-Pe[$-1])/xe:1,le=Z[$]-Z[$-1],Le=he[$]-he[$-1],ve=K>0?Math.atan2(-Le,le):ze[3];K>0&&D<.5&&(ve+=G(Me[3]-ve)*(1-Gt(D,0,.5))),D>K&&(ve+=G(ze[3]-ve)*Gt(D-K,0,.8)),j=Z[$-1]+le*De,L=he[$-1]+Le*De,J(_s);let at=O;for(let $e=0;$e<z&&at>0;$e++)se($e,j,L,_s)&&ce($e,j,L)<dc&&(at=0);let ct=A*5;c[ct]=j,c[ct+1]=Me[1]+T*N,c[ct+2]=L,c[ct+3]=ve,c[ct+4]=at}}return{M:s,Z:a,crew:c,machines:R,crewStep:me,zsd:ce,get nZ(){return z},get nS(){return g}}}var Fa={lat:30.250453,lon:-97.719913},Mr=17*Math.PI/180,ka=400,sa=180,Po=140,yr=164/11,Lo=4;var xc=e=>`
float Hh(float n){ float a=mod(n,1009.); return mod(a*a*7.+a*31.+13.,1009.)/1009.; }
float hwX(float k){ return mod(k,4.)==0.?11.:6.5; } float hwZ(float m){ return mod(m,5.)==0.?11.:6.5; }
float h21(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
float vn(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
${e?`${sr}
float fb(vec2 p){ return nzFb(p); }`:"float fb(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*vn(p); p*=2.03; a*=.5; } return v; }"}
float sdBox(vec2 p, vec2 c, vec2 h){ vec2 q=abs(p-c)-h; return length(max(q,0.))+min(max(q.x,q.y),0.); }
float cov(float d, float w){ return clamp(0.5-d/max(w,1e-3),0.,1.); }   // anti-aliased coverage of a signed distance
vec4 cubicW(float v){ float v2=v*v, v3=v2*v; return vec4(1.-3.*v+3.*v2-v3, 4.-6.*v2+3.*v3, 1.+3.*v+3.*v2-3.*v3, v3)/6.; }
float bicubicR(sampler2D t, vec2 uv, vec2 res){   // B-spline from 4 bilinear taps: low-res maps stay round up close
  uv=uv*res-.5; vec2 f=fract(uv); uv-=f; vec4 xc=cubicW(f.x), yc=cubicW(f.y);
  vec4 c=uv.xxyy+vec2(-.5,1.5).xyxy, sw=vec4(xc.xz+xc.yw, yc.xz+yc.yw), o=(c+vec4(xc.yw,yc.yw)/sw)/res.xxyy;
  float a=texture2D(t,o.xz).r, b=texture2D(t,o.yz).r, d=texture2D(t,o.xw).r, e=texture2D(t,o.yw).r;
  return mix(mix(e,d,sw.x/(sw.x+sw.y)), mix(b,a,sw.x/(sw.x+sw.y)), sw.z/(sw.z+sw.w)); }
`,wc=e=>`
vec2 toGeo(vec2 p){ return vec2(p.x*uRot.x-p.y*uRot.y, p.x*uRot.y+p.y*uRot.x); }
float orthoW(vec2 g){ vec2 a=abs(g); return uOrthoOn*(1.-smoothstep(${ka-90}.,${ka-4}.,max(a.x,a.y))); }
vec3 ortho(vec2 g){ vec3 c=texture2D(tOrtho,vec2(g.x/${2*ka}.+.5,.5-g.y/${2*ka}.)).rgb;
  vec3 l=texture2D(tOrthoL,vec2(g.x/${2*e}.+.5,.5-g.y/${2*e}.)).rgb; vec2 a=abs(g);
  return mix(c,l,uOrthoLOn*(1.-smoothstep(${(e*.85).toFixed(1)},${e-2}.,max(a.x,a.y)))); }
// round feathers, never square: each photo hands over to the next one out well inside its own edge
float circW(vec2 g, float hf){ return 1.-smoothstep(.55*hf,.95*hf,length(g)); }
vec4 photoLayers(vec2 g){
  float wc=uOrthoCOn*circW(g,40000.), wb=uOrthoBOn*circW(g,4000.), wa=uOrthoOn*circW(g,${ka}.);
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
}`,oi=e=>`{
  vec2 bp=vLoc.xz; float bw=max(length(fwidth(bp)),1e-3), fade=1.-smoothstep(.15,.9,bw);   // only where it can resolve
  if(fade>0.){
    float e=.18; vec2 ex=vec2(e,0.), ez=vec2(0.,e);
    #define BH(q) (dot(ortho(toGeo(q)),vec3(.3,.5,.2))*.9*uOrthoOn+fb((q)*1.6)*.1+vn((q)*6.)*.025)
    float gx=(BH(bp+ex)-BH(bp-ex))/(2.*e), gz=(BH(bp+ez)-BH(bp-ez))/(2.*e);
    #undef BH
    normal=normalize(normal+(viewMatrix*vec4(-gx,0.,-gz,0.)).xyz*${e}*fade);
  } }`;function ai({THREE:e,scene:t,renderer:r,sunLight:s,hemi:a,ORIGIN:c,earthU:z,ortho:g={},nz:F=null}){let p=xc(!!F),V=g.lotHalf||200,B=wc(V),v=new e.Group;v.position.copy(c),v.visible=!1,t.add(v);let h={uG:{value:0},uNight:{value:0},uT:{value:0},uWork:{value:0},uSunL:{value:new e.Vector3(0,1,0)},uOrigin:{value:c.clone()},tMap:z.tMap,tLights:z.tLights,uLL:{value:new e.Vector2(Fa.lat,Fa.lon)},uDig:{value:0},uPile:{value:0},uBack:{value:0},uClear:{value:0},uProg:{value:0},tOrtho:{value:null},uOrthoOn:{value:0},tOrthoL:{value:null},uOrthoLOn:{value:0},tOrthoB:{value:null},uOrthoBOn:{value:0},tOrthoC:{value:null},uOrthoCOn:{value:0},uRot:{value:new e.Vector2(Math.cos(Mr),Math.sin(Mr))}};F&&(h.tNz={value:F});{let M=new e.DataTexture(new Uint8Array([90,80,66,255]),1,1);M.needsUpdate=!0,h.tOrtho.value=M,h.tOrthoL.value=M}{let M=new e.DataTexture(new Uint8Array([70,72,60,255]),1,1);M.needsUpdate=!0,h.tOrthoB.value=M,h.tOrthoC.value=M}let f={},I=500,R=(M,S,d,k=!1)=>M?Do(e,M,{flipY:!0,colorSpace:e.SRGBColorSpace}).then(m=>{if(m.anisotropy=8,m.needsUpdate=!0,r&&r.initTexture)try{r.initTexture(m)}catch{}return h[S].value=m,k?f[d]=performance.now():h[d].value=1,!0},()=>!1):Promise.resolve(!1),ce=Promise.all([R(g.lot,"tOrthoL","uOrthoLOn"),R(g.site,"tOrtho","uOrthoOn")]),se=Promise.all([ce,R(g.km8,"tOrthoB","uOrthoBOn",!0),R(g.km80,"tOrthoC","uOrthoCOn",!0)]),j=0,L=(M,S,d,k,m,q,ee,Q,_)=>{let be="tfsite"+j++;return M.customProgramCacheKey=()=>be,M.onBeforeCompile=nt=>{Object.assign(nt.uniforms,h),nt.vertexShader=`uniform vec3 uOrigin; uniform float uDig,uPile,uBack; varying vec3 vLoc;
`+p+S+`
`+nt.vertexShader,Q&&(nt.vertexShader=nt.vertexShader.replace("#include <beginnormal_vertex>",Q)),nt.vertexShader=nt.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
`+d+`
vLoc=(modelMatrix*vec4(transformed,1.)).xyz-uOrigin;`),nt.fragmentShader=`uniform float uG,uNight,uT,uWork,uClear,uProg,uOrthoOn,uOrthoLOn,uOrthoBOn,uOrthoCOn; uniform vec3 uSunL; uniform sampler2D tMap,tLights,tOrtho,tOrthoL,tOrthoB,tOrthoC; uniform vec2 uLL,uRot; varying vec3 vLoc;
`+p+B+k+`
`+nt.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+m).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
`+q).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
`+ee).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
`+(_||""))},M},ne=`
  vec3 SOD=vec3(1.,.58,.24);
  vec2 llUv(vec2 p){ float lat=uLL.x-p.y/110574., lon=uLL.y+p.x/(111320.*cos(radians(uLL.x))); return vec2((lon+180.)/360.,(lat+90.)/180.); }
  // one house slot: returns roof coverage and fills colour/height; painted only outside the 3D ring
  float house(vec2 lc, float ci, float cj, float row, out vec3 roof, out float ht, out vec2 porch, out float pool, out vec2 poolC, float w){
    float s=floor((lc.x+82.)/${yr.toFixed(6)}); roof=vec3(0.); ht=0.; pool=0.; porch=vec2(1e5); poolC=vec2(1e5);
    if(s<0.||s>10.) return 0.;
    float n=ci*157.+cj*311.+row*71.+s*13.+500.;
    if(Hh(n)>0.92) return 0.;
    float cx=-82.+(s+.5)*${yr.toFixed(6)}, front=row<.5? -70.+hwZ(cj-1.) : 70.-hwZ(cj), dir=row<.5?1.:-1.;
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
        float s=floor((lc.x+82.)/${yr.toFixed(6)}), cxs=-82.+(s+.5)*${yr.toFixed(6)};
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
  }`,te=L(new e.MeshStandardMaterial({roughness:1,metalness:0,polygonOffset:!0,polygonOffsetFactor:2,polygonOffsetUnits:2}),"","",ne+`
vec3 gA; float gR; vec3 gE;`,`if(abs(vLoc.x)<74.8&&abs(vLoc.z)<54.8) discard; // the lot mesh owns this patch (the pit goes below the ground plane)
  float gw=max(length(fwidth(vLoc.xz)),1e-3); groundShade(vLoc.xz,gw,gA,gR,gE);
  { vec2 gq=toGeo(vLoc.xz); vec4 ph=photoLayers(gq); if(ph.a>0.){ gA=mix(gA,ph.rgb,ph.a); gR=mix(gR,.95,ph.a); }
    float ow=uOrthoOn*circW(gq,400.); if(ow>0.) gE=mix(gE,orthoNight(gq,gw)*uNight,ow*(1.-smoothstep(1.,3.,gw))); }
  diffuseColor.rgb=gA;`,"roughnessFactor=gR;","totalEmissiveRadiance+=gE;",null,oi(.35)),J=new e.Mesh(new e.PlaneGeometry(1,1).rotateX(-Math.PI/2),te);J.position.y=-.06,J.receiveShadow=!0,J.frustumCulled=!1,v.add(J);let Me=`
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
  }`,ze=L(new e.MeshStandardMaterial({roughness:1,metalness:0}),Me,"transformed.y+=pitH(position.xz);",`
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
    vec2 LT[4]; ${na.map(([M,S],d)=>`LT[${d}]=vec2(${M}.,${S}.);`).join(" ")}
    for(int i=0;i<4;i++){ float d=length(p-LT[i]); E+=col*vec3(1.,.93,.8)*.25*exp(-d*d/700.)*uWork; }
    lA=col; lR=rough; lE=E;
    diffuseColor.rgb=lA;`,"roughnessFactor=lR;","totalEmissiveRadiance+=lE;",`vec3 objectNormal; { float e=.6; vec2 p=position.xz;
      objectNormal=normalize(vec3(-(pitH(p+vec2(e,0.))-pitH(p-vec2(e,0.)))/(2.*e),1.,-(pitH(p+vec2(0.,e))-pitH(p-vec2(0.,e)))/(2.*e))); }
    #ifdef USE_TANGENT
      vec3 objectTangent = vec3( tangent.xyz );
    #endif`,oi(.9)),ke=new e.Mesh(new e.PlaneGeometry(150,110,150,110).rotateX(-Math.PI/2),ze);ke.receiveShadow=!0,v.add(ke);let H=(M,S=.7,d=0,k)=>new e.MeshStandardMaterial({color:M,roughness:S,metalness:d,...k?{emissive:k}:{}}),Se={yel:H(15774218,.5,.1),dark:H(1842204,.85),glass:H(1450540,.15,.4),white:H(15328991,.55),conc:H(12038824,.9),grey:H(8223607,.6,.3),orange:H(15229980,.5),blue:H(2775720,.6),ply:H(12613434,.8),rust:H(8010524,.9),green:H(2242602,.9),lamp:new e.MeshBasicMaterial({color:16777215}),drum:H(14210252,.4,.3)},G=(M,S,d,k,m=0,q=0,ee=0,Q)=>{let _=new e.Mesh(new e.BoxGeometry(M,S,d),k);return _.position.set(m,q,ee),_.castShadow=_.receiveShadow=!0,(Q||v).add(_),_},ge=(M,S,d,k,m,q,ee,Q="z")=>{let _=new e.CylinderGeometry(M,M,S,14);Q==="z"?_.rotateX(Math.PI/2):Q==="x"&&_.rotateZ(Math.PI/2);let be=new e.Mesh(_,d);return be.position.set(k,m,q),be.castShadow=!0,ee.add(be),be},Z=new e.Matrix4,he=new e.Quaternion,Pe=new e.Vector3,Ze=new e.Vector3,Ge=new e.Vector3(0,1,0),Ve=new e.Vector3(1e-4,1e-4,1e-4),we=(M,S,d)=>{let k=Math.min(1,Math.max(0,(M-S)/(d-S)));return k*k*(3-2*k)},Ke=[],Fe=new e.InstancedMesh(new e.IcosahedronGeometry(1,1),H(2044692,.95),Ke.length);Fe.castShadow=Fe.receiveShadow=!0,v.add(Fe);{let M=[];for(let d=-75;d<75;d+=3)M.push([d+1.5,-55,0],[d+1.5,55,0]);for(let d=-55;d<55;d+=3)M.push([-75,d+1.5,1]),d>-32&&d<-6||d>18&&d<42||M.push([75,d+1.5,1]);let S=new e.InstancedMesh(new e.BoxGeometry(3,1.8,.08).translate(0,.9,0),Se.green,M.length);M.forEach(([d,k,m],q)=>{Z.compose(Pe.set(d,0,k),he.setFromAxisAngle(Ge,m?Math.PI/2:0),Ze.set(1,1,1)),S.setMatrixAt(q,Z)}),S.castShadow=!0,v.add(S)}let We=[new e.PointLight(16773336,0,90,1.6),new e.PointLight(16773336,0,90,1.6)];We[0].position.set(-30,14,-10),We[1].position.set(30,14,10),We.forEach(M=>v.add(M));let{exA:me,exB:X,trucks:b,dozer:O,pump:A,mixers:W,crane:Y,crew:ae,towers:D,roofs:T}=gs({THREE:e,group:v,D:Lo,towers:na}),w=ti(),x=w.M,K=[];for(let M=-28;M<=28;M+=8)for(let S=-16;S<=16;S+=8)K.push([M,S]);let N=new e.InstancedMesh(new e.BoxGeometry(.75,1,.75).translate(0,.5,0),Se.conc,K.length);N.castShadow=N.receiveShadow=!0,v.add(N);let E=[[-12,-4,8,6],[14,5,6,6]].map(([M,S,d,k])=>{let m=G(d,1,k,Se.conc,M,-Lo,S);return m.geometry.translate(0,.5,0),m}),$=[];for(let M=-28;M<28;M+=8)for(let S=-18;S<18;S+=9)$.push([M+4,S+4.5]);let xe=new e.InstancedMesh(new e.BoxGeometry(7.8,.35,8.8),Se.ply,$.length);xe.castShadow=xe.receiveShadow=!0,v.add(xe);let De={},le=new e.Vector3,Le=new e.Color,ve=new e.Color,at=D[0].material.color.clone(),ct=e.MathUtils.degToRad(.1),$e=e.MathUtils.degToRad(2.5),wt=new e.Vector3,zt=new e.Vector3(1,0,0),Ct=(M,S,d)=>{wt.subVectors(d,S);let k=wt.length();M.position.copy(S).add(d).multiplyScalar(.5),M.scale.set(k,1,1),M.quaternion.setFromUnitVectors(zt,wt.normalize())},Vt=new e.Vector3,Tt=new e.Vector3,Lt=new e.Vector3,ie=new e.Vector3,de=new e.Vector3,He=new e.Vector3(0,1,0),et=M=>fr(s,c,M,400,ie,de);function ut({g:M,t:S,hour:d}){for(let ue in f){let Ae=Math.min(1,(performance.now()-f[ue])/I);h[ue].value=Ae*Ae*(3-2*Ae),Ae>=1&&delete f[ue]}let k=M,{sinE:m,el:q,az:ee}=vr(d,De),Q=Math.round(.5*(q+$e+Math.sqrt((q-$e)**2+4e-4))/ct)*ct,_=Math.round(ee/ct)*ct;le.set(Math.cos(Q)*Math.sin(_),Math.sin(Q),-Math.cos(Q)*Math.cos(_));let be=we(m,-.1,.12),nt=1-be,je=1-we(m,.05,.5);h.uSunL.value.copy(le),h.uNight.value=we(-m,-.02,.12),h.uT.value=S,h.uG.value=M,h.uProg.value=k,h.uWork.value=h.uNight.value*we(k,.03,.06),s.color.setRGB(1,.93-je*.25,.85-je*.45),s.intensity=3.2*we(m,-.02,.1),et(le),a.color.copy(Le.setRGB(.42,.58,1).lerp(ve.setRGB(.06,.07,.12),nt)),a.groundColor.setRGB(.42*be+.02,.34*be+.02,.24*be+.03),a.intensity=.6+.95*be;let Ue=h.uWork.value;We.forEach(ue=>ue.intensity=140*Ue),D[0].material.color.copy(at).multiplyScalar(Ue),D.forEach(ue=>ue.visible=Ue>.002),h.uClear.value=we(k,0,.07),h.uDig.value=we(k,.07,.36),h.uPile.value=we(k,.08,.24)*(1-we(k,.3,.46))*.9+.1*we(k,.3,.46),h.uBack.value=we(k,.8,.93),Ke.forEach(([ue,Ae,qe],At)=>{let bt=1-we(k,.005+At*.004,.02+At*.004);Z.compose(Pe.set(ue,qe*.55+1.6,Ae),he.setFromAxisAngle(Ge,At),bt>.01?Ze.set(qe*bt,qe*.55*bt,qe*bt):Ve),Fe.setMatrixAt(At,Z)}),Fe.instanceMatrix.needsUpdate=!0,w.machines(S,k);for(let ue=0;ue<2;ue++){let Ae=ue?X:me,qe=x.ex[ue];Ae.g.visible=qe.on,Ae.up.rotation.y=qe.slew,Ae.boom.rotation.z=qe.boom,Ae.stick.rotation.z=qe.stick,Ae.g.position.set(qe.x,qe.y,qe.z),Ae.g.rotation.y=0}for(let ue=0;ue<4;ue++){let Ae=b[ue],qe=x.tr[ue];Ae.g.visible=qe.on,Ae.g.position.set(qe.x,0,qe.z),Ae.g.rotation.y=qe.yaw,Ae.load.visible=qe.load,Ae.load.scale.y=.6+.4*qe.fill}{let ue=x.dz;O.visible=ue.on,ue.on&&(O.position.set(ue.x,ue.y,ue.z),O.rotation.y=ue.yaw)}let Ce=x.pouring;if(A.g.visible=A.s1.visible=A.s2.visible=A.hose.visible=W[0].g.visible=W[1].g.visible=Ce,Ce){let ue=x.pump.bx,Ae=x.pump.C;A.g.position.set(ue,0,-29),Vt.set(ue,3.2,-29),Lt.set(Ae[0],Ae[1],Ae[2]),Tt.copy(Vt).lerp(Lt,.45),Tt.y=16,Ct(A.s1,Vt,Tt),Ct(A.s2,Tt,Lt),Ct(A.hose,Lt,Pe.copy(Lt).setY(-Lo+.2));for(let qe=0;qe<2;qe++){let At=W[qe];At.g.position.set(x.mix[qe].x,0,x.mix[qe].z),At.d.rotation.x=S*3+qe}}{let ue=x.up,Ae=40*ue+.01,qe=x.crane;Y.g.visible=ue>.01,Y.mast.scale.y=Ae,Y.top.position.y=Ae,Y.top.visible=ue>.95,Y.top.rotation.y=qe.slew,Y.trolley.position.x=qe.tr,Y.line.scale.y=qe.drop,Y.line.position.y=-.8-qe.drop/2,Y.hook.position.y=-1.2-qe.drop}K.forEach(([ue,Ae],qe)=>{let At=Math.floor((ue+32)/16)*2+(Ae<0?0:1),bt=we(k,.47+At*.028+.07,.47+At*.028+.12);Z.compose(Pe.set(ue,-Lo,Ae),he.identity(),bt>.01?Ze.set(1,3.6*bt,1):Ve),N.setMatrixAt(qe,Z)}),N.instanceMatrix.needsUpdate=!0,E.forEach((ue,Ae)=>{let qe=we(k,.56+Ae*.03,.98);ue.visible=qe>.01,ue.scale.y=Math.max(.01,13*qe)}),$.forEach(([ue,Ae],qe)=>{let At=we(k,.8+(ue+28)/56*.15+qe%4*.01,.84+(ue+28)/56*.15+qe%4*.01);Z.compose(Pe.set(ue,-.25,Ae),he.identity(),At>.5?Ze.set(1,1,1):Ve),xe.setMatrixAt(qe,Z)}),xe.instanceMatrix.needsUpdate=!0,w.crewStep(S,k);let Te=w.crew;for(let ue=0;ue<44;ue++){let Ae=ue*5,qe=Te[Ae+4];Z.compose(Pe.set(Te[Ae],Te[Ae+1],Te[Ae+2]),he.setFromAxisAngle(Ge,Te[Ae+3]),qe>.01?Ze.set(qe,qe,qe):Ve),ae.setMatrixAt(ue,Z)}return ae.instanceMatrix.needsUpdate=!0,{hour:d,prog:k,sinE:m,sunL:le,night:h.uNight.value}}function tt(M,S){let d=Math.max(4e3,S*12);J.scale.set(d,1,d),J.position.x=M.x,J.position.z=M.z}let l=.05;async function C({next:M=()=>Promise.resolve(),alive:S=()=>!0}={}){let d=await vs();if(!S())return null;let k=xs(e,ps(d,l)),m=0,q=0;try{for(let ee of T){if(await M(),!S())return null;m+=ws(ee,k),q++}}finally{for(let ee in k)k[ee].dispose()}return{machines:q,tris:m}}return{group:v,update:ut,follow:tt,uniforms:h,D:Lo,ready:ce,readyAll:se,addShrouds:C}}var pn=Math.log,Sr=(e,t,r)=>{let s=Math.min(1,Math.max(0,(e-t)/(r-t)));return s*s*(3-2*s)},Ar=17*Math.PI/180,bc=(e,t,r)=>r.set(e*Math.cos(Ar)+t*Math.sin(Ar),0,-e*Math.sin(Ar)+t*Math.cos(Ar)),ri=[{D:3900,nx:-.34,ny:.3,r:260,turn:240,v:3200,span:36,drift:50,T:7.5},{D:6800,nx:.34,ny:0,r:420,turn:-70,v:3200,span:60,drift:50,T:8.5},{D:5e3,nx:.5,ny:.55,alt:1600,hdg:172,v:1800,span:36,land:!0,drift:300,T:14},{D:7e3,nx:.75,ny:.8,alt:2300,hdg:175,v:1800,span:34,land:!0,drift:300,T:16},{D:4500,nx:-.6,ny:-.5,alt:2e3,hdg:352,v:2e3,span:36,drift:300,T:15,hi:!0},{D:14e3,nx:-.5,ny:.4,alt:9500,hdg:62,v:3e3,span:60,drift:300,T:13,hi:!0},{D:18e3,nx:.45,ny:-.3,alt:11300,hdg:258,v:3200,span:64,drift:300,T:12,hi:!0},{D:11e3,nx:-.2,ny:.6,alt:7200,hdg:128,v:2600,span:36,drift:300,T:15,hi:!0}],ni=[[-.5,0,-.12,0],[.5,0,-.12,1],[0,.03,-.52,2],[-.5,0,-.135,3],[.5,0,-.135,3],[0,.07,.02,4],[0,-.06,.06,4]],yc=[[-.11,-.04,.14,5],[.11,-.04,.14,5]],Mc=`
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
}`,Sc=`float ss2(float x,float a,float b){ return clamp((x-a)/max(b-a,1e-4),0.,1.); }
`,Ac=`
varying vec3 vCol; varying float vK;
void main(){
  vec2 q=gl_PointCoord*2.-1.; float d2=dot(q,q); if(d2>1.) discard;
  float g=mix(exp(-d2*2.5)*(1.-d2),exp(-d2*40.)+.12*exp(-d2*6.)*(1.-d2),vK); // a soft dot when it is a point; hot core + halo up close
  gl_FragColor=vec4(vCol*g,1.);
}`;function si({THREE:e,parent:t,high:r=!0}){let s=r?ri:ri.filter(H=>!H.hi),a=s.length,c=[],z=[],g=[];s.forEach((H,Se)=>{for(let[G,ge,Z,he]of H.land?ni.concat(yc):ni)c.push(Se),z.push(he),g.push(G*H.span,ge*H.span,Z*H.span)});let F=new e.BufferGeometry;F.setAttribute("position",new e.BufferAttribute(new Float32Array(c.length*3),3)),F.setAttribute("aId",new e.BufferAttribute(new Float32Array(c),1)),F.setAttribute("aKind",new e.BufferAttribute(new Float32Array(z),1)),F.setAttribute("aOff",new e.BufferAttribute(new Float32Array(g),3));let p=()=>new e.Vector3,V={uC:{value:Array.from({length:8},p)},uF:{value:Array.from({length:8},()=>new e.Vector3(0,0,-1))},uA:{value:new Array(8).fill(0)},uPh:{value:s.map((H,Se)=>Se*.618034%1).concat(new Array(8-a).fill(0))},uT:{value:0},uProj:{value:1e3},uMin:{value:2},uMax:{value:72}},B=new e.ShaderMaterial({uniforms:V,vertexShader:Mc.replace("void main(){",Sc+"void main(){"),fragmentShader:Ac,transparent:!0,depthWrite:!1,depthTest:!0,blending:e.AdditiveBlending,fog:!1}),v=new e.Points(F,B);v.frustumCulled=!1,v.renderOrder=2,v.name="aircraft",t.add(v);let h=s.map((H,Se)=>({spec:H,i:Se,p0:p(),fwd:new e.Vector3(0,0,-1),lam0:pn(H.D),pos:p(),a:0})),f={pos:p(),look:p(),up:p(),fov:38},I=p(),R=p(),ce=p(),se=p(),j=p(),L=(H,Se)=>{let G=H*Math.PI/180;return bc(Math.sin(G),-Math.cos(G),Se).normalize()};function ne(H,Se){for(let G of h){let ge=G.spec;H(ge.D,f),I.copy(f.look).sub(f.pos).normalize(),R.crossVectors(I,f.up).normalize(),ce.crossVectors(R,I);let Z=Math.tan(f.fov*Math.PI/360),he=Z*Se;if(se.copy(I).addScaledVector(R,ge.nx*he).addScaledVector(ce,ge.ny*Z).normalize(),G.p0.copy(f.pos).addScaledVector(se,ge.r!=null?ge.r:(ge.alt-f.pos.y)/se.y),ge.hdg!=null)L(ge.hdg,G.fwd);else{let Pe=ge.turn*Math.PI/180;j.copy(ce).setY(0).normalize(),G.fwd.copy(R).setY(0).normalize().multiplyScalar(Math.cos(Pe)).addScaledVector(j,Math.sin(Pe)).normalize()}}}function te(H,Se,G){let ge=H.spec,Z=((G/ge.T+V.uPh.value[H.i]*3.7)%1+1)%1;return H.pos.copy(H.p0).addScaledVector(H.fwd,ge.v*(Se-H.lam0)+ge.drift*(2*Z-1)),Sr(Z,0,.07)*(1-Sr(Z,.93,1))}let J=0;function Me({lam:H,t:Se,sinE:G,proj:ge,pr:Z=1}){if(J=Sr(-G,-.035,.03)*(1-Sr(H,pn(6e4),pn(25e4))),v.visible=J>.001,!v.visible){for(let he of h)he.a=0;return J}return V.uT.value=Se,V.uProj.value=ge,V.uMin.value=3*Z,V.uMax.value=96*Z,h.forEach((he,Pe)=>{he.a=J*te(he,H,Se),V.uC.value[Pe].copy(he.pos),V.uF.value[Pe].copy(he.fwd),V.uA.value[Pe]=he.a}),J}function ze(H,Se,G,ge){let Z=h[H],he=te(Z,Se,G);return ge.copy(Z.pos),he}function ke(){t.remove(v),F.dispose(),B.dispose()}return{points:v,layout:ne,update:Me,at:ze,fleet:h,dispose:ke}}var uo=.46,$t=.4,Oa=.6;function ii({THREE:e}){let t=(fe,pe,Qe)=>new e.Vector3(fe,pe,Qe),r=Math.PI/180,s=t(0,1,0),a=11.25,c=-52,z=17.5,g=-22,F=11.8,p=18,V=11.65,B=-.7,v=.018,h=54,f=-.745,I=-.725,R=-.66,ce=-.45,se=-.9,j=-.16,L=25,ne=.65,te=-35*r,J=.19,Me=.002,ze=t(-.6543,.2642,-.7086),ke=t(.5744,-.4358,-.6929),H=2,Se=t(-1,.22,-.55).normalize(),G=t(0,0,0),ge=t(0,1,0).addScaledVector(Se,-Se.y).normalize(),Z=G.clone().addScaledVector(Se,-23).addScaledVector(ge,10.4),he=Z.clone().addScaledVector(Se,60).addScaledVector(ge,-9),Pe=t(.0106681,.002613,.0218856),Ze=Pe.clone().normalize(),Ge=Pe.length(),Ve=t(25.216,6.526,17.498),we=Ve.clone().negate().normalize(),Ke=we.clone().cross(s).normalize(),Fe=Ke.clone().cross(we),We=(fe,pe)=>t().addScaledVector(we,pe*Math.sin(fe*r)).addScaledVector(Fe,pe*Math.cos(fe*r)),me=(fe,pe=t())=>pe.set(0,0,0).addScaledVector(we,Math.cos(fe*r)).addScaledVector(Fe,Math.sin(fe*r)),X=fe=>Math.atan2(fe.dot(Fe),fe.dot(we))/r,b=4,O=480,A=me(b).multiplyScalar(O),W=(fe,pe,Qe)=>t(fe,pe,Qe).add(A),Y=t(70,20,100),ae=t(Y.x,0,Y.z).normalize(),D=Y.clone().cross(s).normalize(),T=(fe,pe)=>ae.clone().multiplyScalar(fe*Math.cos(pe*r)).addScaledVector(s,fe*Math.sin(pe*r)).add(A),w=W(70,20,100),x=T(49.5,10.6),K=T(41.67,11.8),N=K.clone().sub(A),E=N.length();N.normalize();let $=L*r,xe=Math.sin($),De=s.clone().addScaledVector(N,-N.y).normalize(),le=t(),Le=t(),ve=t();{let fe=rt=>(le.copy(N).multiplyScalar(rt).addScaledVector(De,Math.sqrt(1-rt*rt)),ve.copy(N).multiplyScalar(E).addScaledVector(le,-(6+ne)),ve.dot(le)/ve.length()-xe),pe=-.95,Qe=.95;for(let rt=0;rt<60;rt++){let Ne=(pe+Qe)/2;fe(Ne)<0?pe=Ne:Qe=Ne}fe((pe+Qe)/2),ve.normalize().negate(),Le.copy(A).addScaledVector(le,6+ne)}let at=K.distanceTo(Le),ct=K.clone().addScaledVector(ve,.55*at),$e=new e.Quaternion().setFromAxisAngle(Y.clone().normalize(),te),wt=(fe,pe)=>pe.setFromAxisAngle(s,J+fe*Me).premultiply($e),zt=We(0,a),Ct=We(p,V),Vt=A.clone().sub(Ct).normalize(),Tt=A.clone().addScaledVector(A.clone().negate().normalize().lerp(Y.clone().normalize(),.62).normalize(),270),Lt=(fe,pe)=>fe.addScaledVector(pe,-fe.dot(pe)).normalize(),ie=t(-.13013639750678707,.2577593941984025,.9574051455608686),de=We(c,z),He=Ve.clone().addScaledVector(Lt(ie.clone(),Ke).add(de.clone().sub(Ve).normalize()).normalize(),1.5),et=[[-1,Z,Ze],[-.9,Ve,ie],[null,He,null],[null,de,null],[null,We(g,F),null],[null,zt,we.clone()],[null,Ct,Vt],[null,Ct.clone().addScaledVector(Vt,70),Vt],[null,Tt,null],[0,w,null],[.16,x,null],[.34,K,ve],[$t,ct,ve],[uo,Le,ve]],ut=et.length,tt=et.map(fe=>fe[1]),l=[];for(let fe=0;fe<ut;fe++){if(et[fe][2]){l.push(et[fe][2].clone());continue}let pe=fe>0?tt[fe].clone().sub(tt[fe-1]).normalize():t(),Qe=fe<ut-1?tt[fe+1].clone().sub(tt[fe]).normalize():t();l.push(pe.add(Qe).normalize())}Lt(l[2],Ke),Lt(l[9],D);let C=tt.slice(0,-1).map((fe,pe)=>fe.distanceTo(tt[pe+1])),M=new e.Curve;M.getPoint=(fe,pe=new e.Vector3)=>{let Qe=Math.min(Math.max(fe,0),1)*(ut-1),rt=Math.min(ut-2,Math.floor(Qe)),Ne=Qe-rt,yt=Ne*Ne,vt=yt*Ne,qt=C[rt];return pe.copy(tt[rt]).multiplyScalar(2*vt-3*yt+1).addScaledVector(l[rt],(vt-2*yt+Ne)*qt).addScaledVector(tt[rt+1],3*yt-2*vt).addScaledVector(l[rt+1],(vt-yt)*qt)},M.arcLengthDivisions=(ut-1)*800;let S=M.getLengths(),d=fe=>{let pe=fe*(S.length-1),Qe=Math.floor(pe);return Qe>=S.length-1?S[S.length-1]:S[Qe]+(S[Qe+1]-S[Qe])*(pe-Qe)},k=tt.map((fe,pe)=>d(pe/(ut-1))),m=[[-1,0,Ge,-3e-5],[-.9,1,.0022,0],[B,5,v,0],[0,9,.075,-4e-5],[.16,10,.012,-1e-5],[.34,11,.006,0],[$t,12,.11,-1e-4],[uo,13,.04,-1e-4]],q=[[2.181,-1],[2.781,-.9],[3.481,-.64],[4.25,-.15],[4.75,0],[8.5,.26],[10.5,.62],[13.5,.9],[15,1.12]],ee=ur(q),Q=m.length,_=new Float64Array(Q),be=new Float64Array(Q),nt=new Float64Array(Q),je=new Float64Array(Q),Ue=null,Ce=0,Te=1,ue=fe=>{let pe=Ce,Qe=Te;for(let rt=0;rt<40;rt++){let Ne=(pe+Qe)/2;Ue(Ne)<fe?pe=Ne:Qe=Ne}return(pe+Qe)/2},Ae=(fe,pe,Qe)=>(fe(pe+Qe)-fe(pe-Qe))/(2*Qe);function qe({S:fe,yE:pe,y1:Qe,vh:rt=900}){Ue=fe,Ce=pe,Te=Qe;let Ne=q[0][0],yt=q[q.length-1][0];for(let vt=0;vt<Q;vt++){let qt=m[vt][0];_[vt]=qt<=-1?pe:ue(qt);let to=1;if(qt>-1){let _t=Ne,ht=yt;for(let Pt=0;Pt<50;Pt++){let fo=(_t+ht)/2;ee(fo)<qt?_t=fo:ht=fo}to=Ae(fe,_[vt],.5)*rt/Math.max(1e-9,Ae(ee,(_t+ht)/2,1e-4))}nt[vt]=m[vt][2]*to,je[vt]=m[vt][3]*to*to}for(let vt=0;vt<Q-1;vt++){let qt=_[vt+1]-_[vt],to=nt[vt],_t=nt[vt+1],ht=je[vt]*qt,Pt=je[vt+1]*qt;be[vt]=(k[m[vt+1][1]]-k[m[vt][1]])/qt-((to+_t)/2+(ht-Pt)/12)}}function At(fe){if(fe<=_[0])return 0;if(fe>=_[Q-1])return k[m[Q-1][1]];let pe=0;for(;fe>_[pe+1];)pe++;let Qe=_[pe+1]-_[pe],rt=(fe-_[pe])/Qe,Ne=rt*rt,yt=Ne*rt,vt=yt*rt,qt=nt[pe],to=nt[pe+1],_t=je[pe]*Qe,ht=je[pe+1]*Qe,Pt=qt*(rt-yt+vt/2)+_t*(Ne/2-2*yt/3+vt/4)+to*(yt-vt/2)+ht*(vt/4-yt/3)+be[pe]*yt*(10-15*rt+6*Ne);return k[m[pe][1]]+Qe*Pt}let bt=[0,1,2].map(fe=>un([-1,-.9],[he.getComponent(fe),G.getComponent(fe)],[0,0])),Wt=fe=>Rt(Nt((fe+.9)/(f+.9))),wo=fe=>Rt(Nt((fe+.9)/(R+.9))),So=fe=>Rt(Nt((fe-I)/(ce-I))),eo=.34,U=$t-.005,oe=un([-1,-.9,B,-.5,-.25,0,.16,.34,$t,uo],[38,48,h,38,31,30,30,32,42,52],[0,0,null,null,null,null,null,null,null,null]),ye=31.26,Ye=ze,Oe=ke,ft=H,Ut=(fe,pe)=>{let Qe=fe+1,rt=Qe<.08?Qe*Qe/.16:Qe-.04,Ne=ft*(rt-.06);return pe.copy(Ye).multiplyScalar(ye*Math.cos(Ne)).addScaledVector(Oe,ye*Math.sin(Ne)).add(G)},Jt=fe=>1+15*(1-Rt(Nt((fe-se)/(j-se)))),kt=fe=>Rt(Nt((fe+.9)/.04))*(1-Rt(Nt((fe-R)/.06))),Dt=fe=>Rt(Nt((fe+.06)/.06));function jt(fe,pe,Qe){let rt=pe.length()-10;Qe.multiplyScalar(Nt((rt-1)/6));let Ne=kt(fe),yt=Dt(fe);return Ne>0&&Qe.addScaledVector(Ke,-Ne*Qe.dot(Ke)),yt>0&&Qe.addScaledVector(D,-yt*Qe.dot(D)),Qe}let Re=t(),Xe=t();function It(fe,pe,Qe,rt){let Ne=Math.min(Math.max(fe,-1),uo),yt=Ne<=-1?_[0]:Ne>=uo?_[Q-1]:ue(Ne),vt=At(yt);if(M.getPoint(M.getUtoTmapping(0,Math.max(0,Math.min(S[S.length-1],vt))),pe),Ne<=-.9)Qe.set(bt[0](Ne),bt[1](Ne),bt[2](Ne));else if(Ne>=ce)Qe.copy(A);else{let to=Wt(Ne),_t=pe.length(),ht=Math.log(_t+(Math.sqrt(Math.max(0,_t*_t-100))-_t)*to),Pt=So(Ne),fo=Math.exp(ht+(Math.log(A.distanceTo(pe))-ht)*Pt);Ne>=R?Qe.copy(A).sub(pe).normalize().multiplyScalar(fo).add(pe):Qe.copy(pe).add(me(wo(Ne)*X(Xe.copy(A).sub(pe)),Xe).multiplyScalar(fo))}let qt=Rt(Nt((Ne-eo)/(U-eo)));return qt>0&&Qe.lerp(Re.copy(pe).addScaledVector(ve,40),qt),rt&&rt.set(0,1,0),oe(Ne)}return{toSun:Se,EARTH:G,MARS:A,C0:Z,L0:he,P1:Ve,H2:K,EN1:le,ENP:Le,LCA:ve,PN:Ke,QN:D,CA:uo,E0:$t,E1:Oa,MOON_R:ye,layout:qe,spaceCam:It,moonAt:Ut,marsFar:Jt,marsQ:wt,drift:jt}}var Cc=.45,Ko=(e,t,r)=>Rt(Nt((e-t)/(r-t)));function gn(e,t,r){if(!(r<1))return t;let s=1-(1-Cc)*Ko(e,-.86,-.74),a=Math.min(2.2,(1.12/r)**s),c=Ko(e,-1,-.9);return 2*Math.atan(Math.tan(t*Math.PI/360)*(1+c*(a-1)))*180/Math.PI}function xn(e,t){let r=1-Ko(t,.6,.8);if(r<=0)return 0;let s=Ko(e,-1,-.93)*(1-Ko(e,-.84,-.74)),a=Ko(e,.5,.6)*(1-Ko(e,.88,.98));return r*(.2*s+.14*a)}function li({high:e=!0,rockets:t=!0}={}){let r=(()=>{let f=7;return()=>(f=f*16807%2147483647)/2147483647})(),s=[62,132,204],a=8,c={land:[[55,-150],[15,-168]],build:[-25,-100]},z=[{x:0,z:0,r:20,bt:.02,kind:"hub"}],g=[];for(let f=0;f<4;f++){let I=Math.PI/8+f*Math.PI/2;z.push({x:Math.cos(I)*96,z:Math.sin(I)*96,r:15,bt:.26+f*.08,kind:"outer"}),g.push({a:I,r0:19,len:62,y:2.6,radius:2.4,bt:.12+f*.07})}let F=(f,I)=>Math.abs(((f-I)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI),p=[],V=[];for(let f=34;f<238;f+=14){let I=f*.11;for(;I<f*.11+Math.PI*2-.05;){let R=Math.min(6.6,2.6+r()*3.2+5*Math.exp(-f/70)),ce=Math.cos(I)*f,se=Math.sin(I)*f,j=[...Array(a)].some((te,J)=>F(I,J*Math.PI/4)*f<R+4),L=f<86&&g.some(te=>F(I,te.a)*f<R+3.5);if(!(j||L||s.some(te=>Math.abs(f-te)<R+3.5)||z.some(te=>Math.hypot(ce-te.x,se-te.z)<te.r+R+3))&&r()>.1){let te=.06+f/238*.58+r()*.08;f>175&&r()<.28?V.push({x:ce,z:se,w:8+r()*4,d:5,h:2.5+r()*2.5,rot:I,bt:te}):p.push({x:ce,z:se,r:R,ys:.72+r()*.35,rot:r()*6.28,bt:te,seed:r()*50})}I+=(2*R+2.6)/f}}let B=[...p].sort((f,I)=>f.bt-I.bt);e||B.forEach((f,I)=>f.skip=I%2===1),t&&B.forEach(f=>{(c.land.some(([I,R])=>Math.hypot(f.x-I,f.z-R)<f.r+16)||Math.hypot(f.x-c.build[0],f.z-c.build[1])<f.r+30)&&(f.skip=!0)});let v=(f,I)=>{let R=Math.sin(f*.1271+I*.3117+1.7)*43758.5453;return R-Math.floor(R)};p.forEach(f=>{let I=v(f.x,f.z);f.type=I<.26?0:I<.56?1:I<.8?2:3,f.h=f.r*f.ys});let h=[];for(let f=262;f<345;f+=4.2)for(let I=.25;I<1.35;I+=3.2/f)h.push({x:Math.cos(I)*f,z:Math.sin(I)*f,bt:.22+(f-262)/83*.22+(I-.25)*.12});return{units:"m, colony space (+y up); bt = build start in city progress 0..1",rings:s.map(f=>({r:f,bt:.02+f/236*.55})),avenues:[...Array(a)].map((f,I)=>({a:I*Math.PI/4,r0:20,r1:250,bt:0})),domes:z,tubes:g,habs:p.filter(f=>!f.skip),fabs:V,solar:{r0:262,r1:345,a0:.25,a1:1.35,panel:[3,2.2],tilt:.5,cells:h},oldPad:{x:Math.cos(-.55)*300,z:Math.sin(-.55)*300,r:26},ships:c.land.map(([f,I])=>({x:f,z:I})),buildPad:{x:c.build[0],z:c.build[1],r:16.5,tower:{x:c.build[0]-12,z:c.build[1]+10}}}}var ko=`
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
`,ci=`
float habLit(float h, float j){ float t0 = 0.03 + 0.6 * fract(h * 13.7 + j); return smoothstep(t0, t0 + 0.04, night) * (0.55 + 0.45 * night); }
`,Ba=ci,Yo=`#include <lights_fragment_maps>
  iblIrradiance *= 1. - 0.9 * night; radiance *= 1. - 0.9 * night;`;function ui({THREE:e,renderer:t,sunDir:r,night:s=0}){let a=(r?r.clone():new e.Vector3(-.95,.24,-.21)).normalize(),c=new e.Scene,z=new e.SphereGeometry(10,64,32),g=new e.ShaderMaterial({side:e.BackSide,depthWrite:!1,uniforms:{sunDir:{value:a},night:{value:s}},vertexShader:"varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform vec3 sunDir; uniform float night; varying vec3 vD;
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
    }`});c.add(new e.Mesh(z,g));let F=new e.PMREMGenerator(t),p=F.fromScene(c,0,.1,100);return F.dispose(),z.dispose(),g.dispose(),p.texture.userData.renderTarget=p,p.texture}function fi({THREE:e,renderer:t,envMap:r=null,frameDetail:s="high"}={}){let a=e.Vector3,c={value:0},z={},g=[];function F(l){let C=[],M=[],S={};for(let Q in l)S[Q]=[];let d=new a,k=new a,m=new a,q=(Q,_,be,nt)=>{C.push(Q.x,Q.y,Q.z),M.push(_.x,_.y,_.z);for(let je in l){let Ue=l[je],Ce=be[je];if(typeof Ce=="function"&&(Ce=Ce(Q,_)),Ce===void 0&&(Ce=Ue===1?0:[0,0,0]),Ue===1)S[je].push(Array.isArray(Ce)?Ce[nt]:Ce);else{let Te=Array.isArray(Ce[0])?Ce[nt]:Ce;for(let ue=0;ue<Ue;ue++)S[je].push(Te[ue]||0)}}},ee={tri(Q,_,be,nt={},je=null,Ue=null){d.subVectors(_,Q),k.subVectors(be,Q),m.crossVectors(d,k).normalize();let Ce=[0,1,2];je&&m.dot(je)<0&&(Ce=[0,2,1],m.negate());let Te=[Q,_,be];for(let ue of Ce)q(Te[ue],Ue?Ue[ue]:m,nt,ue)},quad(Q,_,be,nt,je={},Ue=null){ee.tri(Q,_,be,je,Ue),ee.tri(Q,be,nt,je,Ue)},box(Q,_,be,nt,je,Ue,Ce={},Te=!0){let ue=new e.BoxGeometry(nt,je,Ue);ue.translate(Q,_,be),ee.geo(ue,Ce,Te?Ae=>Ae.y<-.5:null),ue.dispose()},geo(Q,_={},be=null,nt=!1){let je=Q.index?Q.toNonIndexed():Q,Ue=je.attributes.position,Ce=je.attributes.normal,Te=new a,ue=new a,Ae=new a,qe=new a,At=new a,bt=new a;for(let Wt=0;Wt<Ue.count;Wt+=3)Te.fromBufferAttribute(Ue,Wt),ue.fromBufferAttribute(Ue,Wt+1),Ae.fromBufferAttribute(Ue,Wt+2),qe.fromBufferAttribute(Ce,Wt),At.fromBufferAttribute(Ce,Wt+1),bt.fromBufferAttribute(Ce,Wt+2),!(be&&be(qe.clone().add(At).add(bt).normalize()))&&(nt?(d.subVectors(ue,Te),k.subVectors(Ae,Te),m.crossVectors(d,k).normalize(),q(Te,m,_,0),q(ue,m,_,1),q(Ae,m,_,2)):(q(Te,qe,_,0),q(ue,At,_,1),q(Ae,bt,_,2)));je!==Q&&je.dispose()},build(){let Q=new e.BufferGeometry;Q.setAttribute("position",new e.Float32BufferAttribute(C,3)),Q.setAttribute("normal",new e.Float32BufferAttribute(M,3));for(let _ in l)Q.setAttribute(_,new e.Float32BufferAttribute(S[_],l[_]));return Q.computeBoundingSphere(),Q.computeBoundingBox(),Q}};return ee}let p=l=>(l.index?l.index.count:l.attributes.position.count)/3,V=(l=>()=>(l=l*16807%2147483647)/2147483647)(11);function B(l){let C=new e.IcosahedronGeometry(1,l-1),M=(1+Math.sqrt(5))/2;C.applyQuaternion(new e.Quaternion().setFromUnitVectors(new a(-1,M,0).normalize(),new a(0,1,0)));let S=C.attributes.position,d=[],k=new Map,m=[],q=new Map,ee=Q=>{let _=`${Math.round(Q.x*1e4)},${Math.round(Q.y*1e4)},${Math.round(Q.z*1e4)}`,be=k.get(_);return be===void 0&&(be=m.length,m.push(Q.clone()),k.set(_,be)),be};for(let Q=0;Q<S.count;Q+=3){let _=[0,1,2].map(je=>{let Ue=new a().fromBufferAttribute(S,Q+je);return Math.abs(Ue.y)<1e-4&&(Ue.y=0),Ue}),be=_[0].clone().add(_[1]).add(_[2]).divideScalar(3);if(be.y<=1e-4)continue;new a().subVectors(_[1],_[0]).cross(new a().subVectors(_[2],_[0])).dot(be)<0&&_.reverse();let nt=_.map(ee);d.push({v:_,c:be});for(let je=0;je<3;je++){let Ue=nt[je],Ce=nt[(je+1)%3],Te=Ue<Ce?Ue+"_"+Ce:Ce+"_"+Ue;q.has(Te)||q.set(Te,[Ue,Ce])}}return C.dispose(),{faces:d,verts:m,edges:[...q.values()]}}function v(l,C,M,S,d,k,m,q,ee=!1){let Q=C.clone().multiplyScalar(S),_=M.clone().multiplyScalar(S),be=_.clone().sub(Q).normalize(),nt=Q.clone().add(_).normalize(),je=new a().crossVectors(be,nt).normalize(),Ue=new a().crossVectors(je,be).normalize(),Ce=ee?[Ue.clone().multiplyScalar(-m).addScaledVector(je,d),Ue.clone().multiplyScalar(k),Ue.clone().multiplyScalar(-m).addScaledVector(je,-d)]:[Ue.clone().multiplyScalar(-m).addScaledVector(je,d),Ue.clone().multiplyScalar(k).addScaledVector(je,d*.5),Ue.clone().multiplyScalar(k).addScaledVector(je,-d*.5),Ue.clone().multiplyScalar(-m).addScaledVector(je,-d)];for(let Te=0;Te<Ce.length-1;Te++)l.quad(Q.clone().add(Ce[Te]),_.clone().add(Ce[Te]),_.clone().add(Ce[Te+1]),Q.clone().add(Ce[Te+1]),q,Ce[Te].clone().add(Ce[Te+1]))}function h(l,C,M,S,d,k,m=4){let q=C.clone().normalize(),ee=q.clone().multiplyScalar(M-.004),Q=new a(0,1,0);Math.abs(q.y)>.9&&Q.set(1,0,0),Q.cross(q).normalize();let _=q.clone().cross(Q),be=q.clone().multiplyScalar(M+d),nt=V()*6.28,je=[...Array(m)].map((Ue,Ce)=>{let Te=nt+Ce/m*Math.PI*2;return ee.clone().addScaledVector(Q,Math.cos(Te)*S).addScaledVector(_,Math.sin(Te)*S)});for(let Ue=0;Ue<m;Ue++)l.tri(je[Ue],je[(Ue+1)%m],be,k,q)}let f=(l,C)=>l.clone().add(new a(V()-.5,V()-.5,V()-.5).multiplyScalar(C)).normalize(),I=[[1,0,0],[0,1,0],[0,0,1]];function R(l,C,M){return l.onBeforeCompile=S=>{S.uniforms.night=c,M(S),S.fragmentShader=S.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        { vec3 dnx = dFdx(normal), dny = dFdy(normal); float k = min(.18, 2. * max(dot(dnx, dnx), dot(dny, dny))); roughnessFactor = sqrt(roughnessFactor * roughnessFactor + k); }`)},l.customProgramCacheKey=()=>"hab-"+C,g.push(l),l}function ce(l,C,M){let S=new e.MeshDepthMaterial({depthPacking:e.RGBADepthPacking});return S.onBeforeCompile=d=>{d.vertexShader=C+ko+d.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
`+M)},S.customProgramCacheKey=()=>"habdepth-"+l,S}let se=B(4),j=.995,L=.9,ne=.985,te=l=>[1-l.y,Math.min(1,Math.abs(l.y-.36)*2.6),V()],J=F({sel:3,bary:3,kind:1}),Me=F({sel:3,bary:3,kind:1}),ze=F({sel:3,bary:3,kind:1}),ke=F({sel:3,bary:3,kind:1}),H=l=>l.clone().normalize(),Se=(l,C)=>l.clone().addScaledVector(C,1).normalize(),G=[[.5,.5,0],[0,.5,.5],[.5,0,.5]];se.faces.forEach(l=>{let C=l.v.map(m=>l.c.clone().lerp(m,L).multiplyScalar(j)),M=te(l.c),S=f(l.c.clone().normalize(),.03).sub(l.c.clone().normalize());J.tri(C[0],C[1],C[2],{sel:M,bary:I,kind:0},l.c,C.map(H)),Me.tri(C[0],C[1],C[2],{sel:M,bary:I,kind:0},l.c,C.map(m=>Se(H(m),S)));let d=[[0,1],[1,2],[0,2]].map(([m,q])=>C[m].clone().add(C[q]).normalize().multiplyScalar(j*.997)),k=[[C[0],d[0],d[2],[I[0],G[0],G[2]]],[d[0],C[1],d[1],[G[0],I[1],G[1]]],[d[2],d[1],C[2],[G[2],G[1],I[2]]],[d[0],d[1],d[2],[G[0],G[1],G[2]]]];for(let[m,q,ee,Q]of k)ze.tri(m,q,ee,{sel:M,bary:Q,kind:0},l.c,[m,q,ee].map(H)),ke.tri(m,q,ee,{sel:M,bary:Q,kind:0},l.c,[m,q,ee].map(_=>Se(H(_),S)))});for(let l of[ze,J]){let C=[[.2,0]];for(let m=0;m<=6;m++){let q=m/6*Math.PI;C.push([.2*Math.cos(q),.2+.2*Math.sin(q)])}C.push([-.2,0]);let M=.7,S=1.2,d=(m,[q,ee])=>new a(m,ee,q);for(let m=0;m<C.length-1;m++){let q=[(C[m][0]+C[m+1][0])/2,(C[m][1]+C[m+1][1])/2-.15];l.quad(d(M,C[m]),d(S,C[m]),d(S,C[m+1]),d(M,C[m+1]),{kind:1,bary:[.3,.3,.3]},new a(0,q[1],q[0]))}let k=new a(S,.17,0);for(let m=0;m<C.length;m++)l.tri(k,d(S,C[m]),d(S,C[(m+1)%C.length]),{kind:1,bary:[.3,.3,.3]},new a(1,0,0));l.quad(new a(S+.006,.02,.11),new a(S+.006,.02,-.11),new a(S+.006,.31,-.11),new a(S+.006,.31,.11),{kind:2,bary:[.3,.3,.3]},new a(1,0,0)),l.quad(new a(S+.01,.2,.05),new a(S+.01,.2,-.05),new a(S+.01,.27,-.05),new a(S+.01,.27,.05),{kind:3,bary:[.3,.3,.3]},new a(1,0,0)),l.quad(new a(.98,.18,.203),new a(1.06,.18,.203),new a(1.06,.26,.203),new a(.98,.26,.203),{kind:3,bary:[.3,.3,.3]},new a(0,0,1))}let ge=J.build(),Z=Me.build(),he=ze.build(),Pe=ke.build(),Ze=F({kind:1}),Ge=F({kind:1}),Ve=s==="low";se.edges.forEach(([l,C])=>v(Ze,se.verts[l],se.verts[C],ne,.017,.019,.014,{kind:0},Ve)),se.verts.forEach(l=>h(Ze,l,ne,.03,.03,{kind:1},Ve?3:4));for(let l of[Ge,Ze]){let C=new e.CylinderGeometry(.075,.085,.05,8,1,!1);C.translate(0,ne+.02,0),l.geo(C,{kind:4},k=>k.y<-.5,!0),C.dispose();let M=.3,S=Math.sqrt(1-M*M)*ne;l.box(M,S+.17,.05,.016,.36,.016,{kind:2});let d=new e.ConeGeometry(.09,.04,9,1,!0);d.rotateX(Math.PI),d.rotateZ(-.9),d.translate(M+.03,S+.3,.05),l.geo(d,{kind:2},null,!0),d.dispose(),l.box(M,S+.36,.05,.03,.03,.03,{kind:3}),l.box(1.2/1.015+.012,.345/1.015,0,.03,.025,.06,{kind:5})}let we=Ze.build(),Ke=Ge.build(),Fe=`#ifdef HAB_FAR
      { float re = min(min(vBary.x, vBary.y), vBary.z), fw = max(fwidth(re), 1e-4), w0 = 0.046;
        float rib = mix(1. - smoothstep(w0 - .5 * fw, w0 + .5 * fw, re), min(1., 5.4 * w0), smoothstep(.6 * w0, 2.5 * w0, fw));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55, .5, .44), rib * .85); habRib = rib; }
      #endif`,We=l=>R(new e.MeshStandardMaterial({color:16777215,roughness:.55,metalness:.08,envMap:r,envMapIntensity:.45}),l?"shell-far":"shell",C=>{C.vertexShader=`attribute vec3 sel; attribute vec3 bary; attribute float kind; varying vec3 vSel; varying vec3 vBary; varying float vKind; varying float vIh; varying float vY; varying float vFrac;
`+ko+C.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      float ih = habInstHash(), frac; vec3 hw; habType(ih, frac, hw);
      transformed *= kind < 0.5 ? step(frac, dot(hw, sel)) : habHasVest(ih);
      vSel = sel; vBary = bary; vKind = kind; vIh = ih; vY = position.y; vFrac = frac;`),C.fragmentShader=(l?`#define HAB_FAR
`:"")+`uniform float night; varying vec3 vSel; varying vec3 vBary; varying float vKind; varying float vIh; varying float vY; varying float vFrac; float habRib = 0.;
`+Ba+C.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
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
      ${Fe}
      }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor + 0.1 * (pr - 0.5), 0.22, max(solar, win));`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
      metalnessFactor = mix(metalnessFactor, 0.55, max(solar, win));`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1., 0.62, 0.3) * win * (0.15 + 2.6 * habLit(vIh, 0.));`).replace("#include <lights_fragment_maps>",Yo)}),me=We(!1),X=We(!0),b=l=>R(new e.MeshStandardMaterial({color:16777215,roughness:.05,metalness:.92,envMap:r,envMapIntensity:1.5}),l?"glass-far":"glass",C=>{C.vertexShader=`attribute vec3 sel; attribute vec3 bary; attribute float kind; varying vec3 vSel; varying vec3 vBary; varying float vIh; varying float vY;
`+ko+C.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      float ih = habInstHash(), frac; vec3 hw; habType(ih, frac, hw);
      transformed *= 1. - step(frac, dot(hw, sel));
      vSel = sel; vBary = bary; vIh = ih; vY = position.y;`),C.fragmentShader=(l?`#define HAB_FAR
`:"")+`uniform float night; varying vec3 vSel; varying vec3 vBary; varying float vIh; varying float vY; float habRib = 0.;
`+Ba+C.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      float pr = fract(vSel.z * 23.7 + vIh * 3.3), edge = min(min(vBary.x, vBary.y), vBary.z), mull = 1. - smoothstep(0.03, 0.07, edge);
      diffuseColor.rgb = mix(mix(vec3(0.30, 0.34, 0.39), vec3(0.42, 0.33, 0.24), step(0.62, pr)), vec3(0.2, 0.19, 0.18), mull);
      ${Fe}
      mull = max(mull, habRib);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor + 0.05 * pr, 0.55, mull);
      roughnessFactor = max(roughnessFactor, 0.05 + 0.25 * smoothstep(40., 300., length(vViewPosition))); // distance floor: far facets stop sparkling`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
      metalnessFactor = mix(metalnessFactor, 0.4, mull);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      float on = 0.45 + 0.55 * step(0.3, fract(vIh * 11.3)), lit = 0.35 + 0.65 * step(0.38, fract(pr * 5.7 + vIh));
      totalEmissiveRadiance += vec3(1., 0.56, 0.24) * habLit(vIh, floor(pr * 4.) * 0.17) * on * lit * (1. - mull) * (0.7 + 0.9 * (1. - vY)) * 1.7;`).replace("#include <lights_fragment_maps>",Yo)}),O=b(!1),A=b(!0);O.userData.night=c;let W=R(new e.MeshStandardMaterial({color:12761517,roughness:.38,metalness:.55,envMap:r,envMapIntensity:.7}),"frame",l=>{l.vertexShader=`attribute float kind; varying float vKind; varying float vHs;
`+ko+l.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      float ih = habInstHash();
      transformed *= kind > 1.5 && kind < 3.5 ? habHasAnt(ih) : (kind > 4.5 ? habHasVest(ih) : 1.);
      vKind = kind;
      #ifdef USE_INSTANCING
        vHs = length(instanceMatrix[0].xyz);
      #else
        vHs = length(modelMatrix[0].xyz);
      #endif`),l.fragmentShader=`uniform float night; varying float vKind; varying float vHs;
`+l.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      float lamp = step(2.5, vKind) * (1. - step(3.5, vKind)) + step(4.5, vKind);
      diffuseColor.rgb *= vKind > 0.5 && vKind < 1.5 ? 0.62 : (vKind > 3.5 && vKind < 4.5 ? 0.5 : 1.);
      // struts/hubs narrower than a pixel: blend toward the shell's colour and finish so they stop shimmering
      float thin = (1. - clamp(0.034 * vHs / max(length(fwidth(vViewPosition)), 1e-5), 0., 1.)) * step(vKind, 1.5);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.58, 0.54), thin * 0.7);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor, 0.6, thin);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
      metalnessFactor = mix(metalnessFactor, 0.1, thin);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += (vKind < 4. ? vec3(1., 0.15, 0.08) : vec3(1., 0.8, 0.55)) * lamp * (0.4 + 4. * night);`).replace("#include <lights_fragment_maps>",Yo)}),Y=ce("shell",`attribute float kind;
`,"transformed *= kind < 0.5 ? 1. : habHasVest(habInstHash());"),ae=ce("frame",`attribute float kind;
`,"float ih0 = habInstHash(); transformed *= kind > 1.5 && kind < 3.5 ? habHasAnt(ih0) : (kind > 4.5 ? habHasVest(ih0) : 1.);"),D=l=>{let C=[[0,.5,0],[.9,.5,0],[1,.5,1],[1.035,.47,1],[1.08,.42,2],[1.16,.29,2],[1.24,.13,2],[1.31,.03,2],[1.37,0,3]],M=[],S=[],d=[],k=(Ce,Te,ue)=>{let Ae=Math.sin(Ce*12.9898+Te*78.233+ue*37.719)*43758.5453;return Ae-Math.floor(Ae)};for(let Ce=0;Ce<C.length;Ce++)for(let Te=0;Te<=l;Te++){let ue=Te%l,Ae=ue/l*Math.PI*2,[qe,At,bt]=C[Ce],Wt=bt===2?k(ue,Ce,1)-.5+.6*(Math.sin(Ae*3+1.3)*.5):0,wo=qe+Wt*.05,So=Math.max(0,At+(bt===2?(k(ue,Ce,2)-.5)*.07+Wt*.03:0));M.push(Math.cos(Ae)*wo,So,Math.sin(Ae)*wo);let eo=k(ue,Ce,3),U=bt===0?[.5+eo*.03,.42+eo*.03,.35+eo*.02]:bt===1?[.36,.32,.28]:bt===2?[.4+eo*.1,.18+eo*.05,.085+eo*.025]:[.38,.17,.08];S.push(...U)}for(let Ce=0;Ce<C.length-1;Ce++)for(let Te=0;Te<l;Te++){let ue=Ce*(l+1)+Te,Ae=ue+l+1;d.push(ue,ue+1,Ae,ue+1,Ae+1,Ae)}let m=new e.BufferGeometry;m.setAttribute("position",new e.Float32BufferAttribute(M,3)),m.setAttribute("color",new e.Float32BufferAttribute(S,3)),m.setIndex(d),m.computeVertexNormals();let q=m.toNonIndexed(),ee=F({color:3,kind:1}),Q=q.attributes.color,_=q.attributes.position,be=q.attributes.normal,nt=new a,je=new a,Ue=new a;for(let Ce=0;Ce<_.count;Ce+=3)nt.fromBufferAttribute(_,Ce),je.fromBufferAttribute(_,Ce+1),Ue.fromBufferAttribute(_,Ce+2),!(nt.distanceTo(je)<1e-6||je.distanceTo(Ue)<1e-6||nt.distanceTo(Ue)<1e-6)&&ee.tri(nt,je,Ue,{color:[0,1,2].map(Te=>[Q.getX(Ce+Te),Q.getY(Ce+Te),Q.getZ(Ce+Te)]),kind:0},null,[0,1,2].map(Te=>new a().fromBufferAttribute(be,Ce+Te)));m.dispose(),q.dispose();for(let Ce=0;Ce<6;Ce++){let Te=Ce/6*Math.PI*2+.26;ee.box(Math.cos(Te)*1,.565,Math.sin(Te)*1,.03,.13,.03,{color:[.25,.24,.23],kind:1})}return ee.build()},T=D(30),w=D(14),x=R(new e.MeshStandardMaterial({color:16777215,vertexColors:!0,roughness:.95,metalness:0}),"pad",l=>{l.vertexShader=`attribute float kind; varying float vKind; varying float vPY;
`+l.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vKind = kind; vPY = position.y;`),l.fragmentShader=`uniform float night; varying float vKind; varying float vPY;
`+l.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1., 0.72, 0.42) * step(0.5, vKind) * step(0.6, vPY) * (0.3 + 5. * night);`)}),K=(()=>{let C=[],M=[],S=[],d=[[.95,.62],[1.3,.38],[1.75,0]];d.forEach(([m,q])=>{for(let ee=0;ee<=30;ee++){let Q=ee/30*Math.PI*2;C.push(Math.cos(Q)*m,.025,Math.sin(Q)*m),M.push(q)}});for(let m=0;m<d.length-1;m++)for(let q=0;q<30;q++){let ee=m*31+q,Q=ee+30+1;S.push(ee,ee+1,Q,ee+1,Q+1,Q)}let k=new e.BufferGeometry;return k.setAttribute("position",new e.Float32BufferAttribute(C,3)),k.setAttribute("alpha",new e.Float32BufferAttribute(M,1)),k.setIndex(S),k.computeBoundingSphere(),k})(),N=new e.ShaderMaterial({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{strength:{value:.75}},vertexShader:`attribute float alpha; varying float vA; void main(){ vA = alpha;
      #ifdef USE_INSTANCING
        vec4 p = modelMatrix * instanceMatrix * vec4(position, 1.);
      #else
        vec4 p = modelMatrix * vec4(position, 1.);
      #endif
      gl_Position = projectionMatrix * viewMatrix * p; }`,fragmentShader:"uniform float strength; varying float vA; void main(){ gl_FragColor = vec4(0.06, 0.025, 0.012, vA * vA * strength); }"}),E=(()=>{let l=F({kind:1,variant:1});l.box(0,.03,0,1.04,.06,1.06,{kind:6,variant:0});let C=.42,M=12,S=[...Array(M+1)].map((m,q)=>{let ee=q/M*Math.PI;return[.5*Math.cos(ee),C+.58*Math.sin(ee)]}),d=(m,q,ee)=>new a(m,ee,q);for(let m of[-1,1])l.quad(d(-.5,.5*m,.06),d(.5,.5*m,.06),d(.5,.5*m,C),d(-.5,.5*m,C),{kind:0,variant:1},new a(0,0,m));for(let m=0;m<M;m++){let[q,ee]=S[m],[Q,_]=S[m+1],be=new a(0,(ee+_)/2-C,(q+Q)/2);l.quad(d(-.5,q,ee),d(.5,q,ee),d(.5,Q,_),d(-.5,Q,_),{kind:0,variant:1},be)}for(let m of[-1,1]){l.quad(d(.5*m,-.5,.06),d(.5*m,.5,.06),d(.5*m,.5,C),d(.5*m,-.5,C),{kind:0,variant:1},new a(m,0,0));for(let q=0;q<M;q++)l.tri(d(.5*m,0,C),d(.5*m,S[q][0],S[q][1]),d(.5*m,S[q+1][0],S[q+1][1]),{kind:0,variant:1},new a(m,0,0))}l.quad(d(.506,-.32,.06),d(.506,.32,.06),d(.506,.32,.66),d(.506,-.32,.66),{kind:1,variant:1},new a(1,0,0)),l.box(.51,.69,0,.012,.03,.7,{kind:3,variant:1});for(let m of[-1,1])l.quad(d(-.44,.506*m,.24),d(.44,.506*m,.24),d(.44,.506*m,.34),d(-.44,.506*m,.34),{kind:2,variant:1},new a(0,0,m));l.quad(d(.2,.507,.06),d(.3,.507,.06),d(.3,.507,.22),d(.2,.507,.22),{kind:1,variant:1},new a(0,0,1)),l.box(-.22,1.02,0,.12,.06,.16,{kind:3,variant:1}),l.box(.12,1.015,0,.08,.05,.1,{kind:3,variant:1}),l.box(-.38,.98,.12,.04,.09,.04,{kind:3,variant:1}),l.box(.515,.74,0,.012,.025,.06,{kind:4,variant:1}),l.box(0,.43,0,1,.74,1,{kind:0,variant:2});for(let[m,q,ee,Q]of[[0,.49,1,.025],[0,-.49,1,.025],[.49,0,.025,1],[-.49,0,.025,1]])l.box(m,.83,q,ee,.06,Q,{kind:0,variant:2});l.box(-.25,.86,.1,.18,.12,.3,{kind:3,variant:2}),l.box(.05,.84,-.18,.1,.08,.12,{kind:3,variant:2});let k=new e.PlaneGeometry(.34,.5);k.rotateX(-Math.PI/2),k.rotateZ(.25),k.translate(.28,.86,.05),l.geo(k,{kind:5,variant:2},null,!0),k.dispose(),l.quad(d(.504,-.22,.06),d(.504,.22,.06),d(.504,.22,.56),d(.504,-.22,.56),{kind:1,variant:2},new a(1,0,0));for(let m of[-1,1])l.quad(d(-.45,.504*m,.46),d(.45,.504*m,.46),d(.45,.504*m,.6),d(-.45,.504*m,.6),{kind:2,variant:2},new a(0,0,m));return l.quad(d(-.504,-.4,.46),d(-.504,.4,.46),d(-.504,.4,.6),d(-.504,-.4,.6),{kind:2,variant:2},new a(-1,0,0)),l.box(.512,.6,0,.012,.025,.06,{kind:4,variant:2}),l.build()})(),$=`attribute float kind; attribute float variant;
`,xe="float shv = fract(habInstHash() * 5.7) < 0.55 ? 1. : 2.; transformed *= (variant < 0.5 || abs(variant - shv) < 0.5) ? 1. : 0.;",De=R(new e.MeshStandardMaterial({color:16777215,roughness:.62,metalness:.18,envMap:r,envMapIntensity:.5}),"shed",l=>{l.vertexShader=$+`varying float vKind; varying vec3 vLP; varying vec3 vSc; varying vec3 vN0;
`+ko+l.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      ${xe}
      vKind = kind; vLP = position; vN0 = normal;
      #ifdef USE_INSTANCING
        vSc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      #else
        vSc = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
      #endif`),l.fragmentShader=`uniform float night; varying float vKind; varying vec3 vLP; varying vec3 vSc; varying vec3 vN0;
`+Ba+l.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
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
      totalEmissiveRadiance += vec3(1., 0.66, 0.36) * win * habLit(fract(vSc.x * 0.37 + vSc.y * 1.31), floor(m.x / 1.4) * 0.11) * (0.4 + 1.8 * bay) + vec3(1., 0.85, 0.6) * lamp * (0.4 + 4. * night);`).replace("#include <lights_fragment_maps>",Yo)}),le=ce("shed",$,xe);function Le(l,{remap:C=0,baryMull:M=!0,color:S=9082530}={}){return R(new e.MeshStandardMaterial({color:S,roughness:.035,metalness:.9,envMap:r,envMapIntensity:1.4,transparent:!0,depthWrite:!1,emissive:16777215,emissiveIntensity:0}),l,d=>{d.vertexShader=(M?`attribute vec3 bary; varying vec3 vBary;
`:"")+`varying float vGY;
`+(`varying float vOh;
`+ko)+d.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
        ${M?"vBary = bary;":""} vGY = position.y; vOh = habInstHash();`),d.fragmentShader=(M?`varying vec3 vBary;
`:"")+`uniform float night; varying float vGY;
varying float vOh;
`+Ba+d.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
        float mull = ${M?"1. - smoothstep(0.035, 0.08, min(min(vBary.x, vBary.y), vBary.z))":"0."};
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.15, 0.14), mull);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.5, mull);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        totalEmissiveRadiance = emissive * vec3(1., 0.6, 0.3) * (1. - mull);
        totalEmissiveRadiance += vec3(1., 0.58, 0.26) * habLit(vOh, 0.31) * 0.22 * (1. - mull) * (1.2 - vGY);`).replace("#include <lights_fragment_maps>",Yo).replace("#include <opaque_fragment>",`
        // the sun glint on near-mirror glass overflows half float (inf), which bloom/DOF smear into a hard square: cap it
        outgoingLight = min(outgoingLight, vec3(12.));
        float fr = pow(1. - clamp(abs(dot(normalize(vViewPosition), normal)), 0., 1.), 2.2);
        float lum = dot(outgoingLight, vec3(0.3, 0.59, 0.11));
        diffuseColor.a = ${C?`clamp(opacity / ${C.toFixed(3)}, 0., 1.)`:"opacity"} * clamp(max(max(mix(0.5, 1., fr), lum * 1.4), mull), 0., 1.);
        #include <opaque_fragment>`)})}let ve=B(8),at=(()=>{let l=F({kind:1});return ve.edges.forEach(([C,M])=>v(l,ve.verts[C],ve.verts[M],1,.0042,.006,.005,{kind:0})),ve.verts.forEach(C=>h(l,C,1,.009,.008,{kind:1},5)),l.build()})(),ct=(()=>{let l=F({bary:3});return ve.faces.forEach(C=>{let M=C.v.map(k=>C.c.clone().lerp(k,.97).multiplyScalar(.994)),S=C.c.clone().normalize(),d=f(S,.02).sub(S);l.tri(M[0],M[1],M[2],{bary:I},C.c,M.map(k=>k.clone().normalize().add(d).normalize()))}),l.build()})(),$e=new e.SphereGeometry(.975,28,10,0,Math.PI*2,0,Math.PI/2),wt=(()=>{let l=F({color:3,kind:1}),C=(S,d,k=!0)=>{l.geo(S,d,m=>m.y<-.5,k),S.dispose()};{let S=new e.CircleGeometry(.985,40);S.rotateX(-Math.PI/2),S.translate(0,.004,0),C(S,{color:[.5,.43,.36]})}let M=[[.62,.05],[.48,.1],[.34,.15]];M.forEach(([S,d])=>{let k=new e.CylinderGeometry(S,S*1.02,d,28);k.translate(0,d/2,0),C(k,{color:(m,q)=>q.y>.5?[.16+V()*.05,.22+V()*.05,.07]:[.62,.57,.5]})});{let S=new e.CylinderGeometry(.065,.085,.6,10);S.translate(0,.3,0),C(S,{color:[.82,.8,.76]})}for(let S of[.24,.36,.48]){let d=new e.CylinderGeometry(.083-S*.03,.083-S*.03,.035,10,1,!0);d.translate(0,S,0),C(d,{color:[.05,.05,.06],kind:1})}for(let S=0;S<7;S++){let d=S/7*Math.PI*2+.3,k=.78+S%2*.06,m=.08+S%3*.05,q=Math.cos(d)*k,ee=Math.sin(d)*k,Q=new e.BoxGeometry(.11,m,.09);Q.rotateY(-d),Q.translate(q,m/2,ee),C(Q,{color:[.84,.82,.78]});let _=new e.BoxGeometry(.114,.02,.094);_.rotateY(-d),_.translate(q,m*.62,ee),C(_,{color:[.05,.05,.06],kind:1})}for(let S=0;S<44;S++){let d=S%3,[k,m]=M[d],q=(d===2?.12:M[d+1][0]+.03)+V()*(k-(d===2?.16:M[d+1][0]+.06)),ee=V()*6.28,Q=.018+V()*.016,_=new e.IcosahedronGeometry(Q,0);_.scale(1,1.4,1),_.translate(Math.cos(ee)*q,m+Q*1.2,Math.sin(ee)*q);let be=V();l.geo(_,{color:[.12+be*.08,.2+be*.08,.06]},null,!0),_.dispose()}return l.build()})(),zt=(()=>{let l=F({color:3});{let C=new e.CylinderGeometry(1.03,1.03,.03,64,1,!0);C.translate(0,.015,0),l.geo(C,{color:[.4,.36,.31]}),C.dispose()}{let C=new e.RingGeometry(.99,1.03,64);C.rotateX(-Math.PI/2),C.translate(0,.03,0),l.geo(C,{color:[.48,.42,.35]}),C.dispose()}{let C=new e.CylinderGeometry(1.035,1.11,.026,64,1,!0);C.translate(0,.013,0),l.geo(C,{color:()=>[.42+V()*.06,.2+V()*.03,.09]}),C.dispose()}return l.build()})(),Ct=R(new e.MeshStandardMaterial({color:14209220,roughness:.34,metalness:.6,envMap:r,envMapIntensity:.7}),"lattice",l=>{l.vertexShader=`attribute float kind; varying float vKind;
`+l.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vKind = kind;`),l.fragmentShader=`uniform float night; varying float vKind;
`+l.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      diffuseColor.rgb *= vKind > 0.5 ? 0.6 : 1.;`).replace("#include <lights_fragment_maps>",Yo)}),Vt=R(new e.MeshStandardMaterial({color:16777215,vertexColors:!0,roughness:.85,metalness:.05}),"interior",l=>{l.vertexShader=`attribute float kind; varying float vKind;${` varying float vOh;
`+ko}
`+l.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vKind = kind; vOh = habInstHash();`),l.fragmentShader=`uniform float night; varying float vKind; varying float vOh;
`+Ba+l.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1., 0.66, 0.36) * step(0.5, vKind) * (0.2 + 3.2 * habLit(vOh, 0.31));`)}),Tt=new e.MeshStandardMaterial({color:16777215,vertexColors:!0,roughness:.95});g.push(Tt);function Lt(){let l=new e.Group;l.name="bigDome";let C=new e.Mesh(at,Ct);C.name="lattice",C.castShadow=C.receiveShadow=!0,C.customDepthMaterial=new e.MeshDepthMaterial({depthPacking:e.RGBADepthPacking});let M=new e.Mesh(wt,Vt);M.name="interior",M.castShadow=M.receiveShadow=!0;let S=new e.Mesh(zt,Tt);S.name="base",S.receiveShadow=!0;let d=new e.Mesh(K,N);d.name="skirt",d.scale.set(.9,1,.9),d.renderOrder=-1,C.add(M,S,d);let k=Le("bigglass",{remap:.28}),m=new e.Mesh(ct,k);m.name="glass",m.receiveShadow=!0,m.castShadow=!0;let q=new e.MeshDepthMaterial({depthPacking:e.RGBADepthPacking,alphaHash:!0,opacity:0,side:e.DoubleSide});m.customDepthMaterial=q;let ee=0;Object.defineProperty(k,"opacity",{get:()=>ee,set:be=>{ee=be,q.opacity=.45*Math.min(1,Math.max(0,be/.28))},configurable:!0}),k.opacity=0;let Q=new e.MeshBasicMaterial({color:16751184,transparent:!0,opacity:0,side:e.BackSide,blending:e.AdditiveBlending,depthWrite:!1});Q.onBeforeCompile=be=>{be.uniforms.night=c,be.vertexShader=`varying float vGY; varying float vOh;
`+ko+be.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vGY = position.y; vOh = habInstHash();`),be.fragmentShader=`uniform float night; varying float vGY; varying float vOh;
`+ci+be.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb *= 2.6 * (0.35 + 1.1 * (1. - vGY)) * habLit(vOh, 0.31) / max(night, 0.02);`)},Q.customProgramCacheKey=()=>"hab-bigglow";let _=new e.Mesh($e,Q);return _.name="glow",l.add(C,m,_),l}let ie=16,de=(()=>{let l=new e.CylinderGeometry(2.4,2.4,1,ie,1,!0).rotateZ(Math.PI/2).translate(.5,0,0),C=l.toNonIndexed();return l.dispose(),C.computeVertexNormals(),C.computeBoundingSphere(),C})(),He=Le("tube",{baryMull:!1,color:8227478});He.emissive.setRGB(1.6,1.6,1.6);let et=(()=>{let l=F({kind:1}),C=16,M=.11/62,S=k=>k/ie*Math.PI*2,d=(k,m,q)=>new a(k,m*Math.sin(q),m*Math.cos(q));for(let k=0;k<=C;k++){let m=Math.min(1-M,Math.max(M,k/C)),q=2.53,ee=2.41;for(let Q=0;Q<ie;Q++){let _=S(Q),be=S(Q+1),nt=(_+be)/2,je=d(0,1,nt);l.quad(d(m-M,q,_),d(m+M,q,_),d(m+M,q,be),d(m-M,q,be),{kind:0},je),l.quad(d(m-M,ee,_),d(m+M,ee,_),d(m+M,ee,be),d(m-M,ee,be),{kind:0},je.clone().negate());for(let Ue of[-1,1])l.quad(d(m+Ue*M,ee,_),d(m+Ue*M,q,_),d(m+Ue*M,q,be),d(m+Ue*M,ee,be),{kind:0},new a(Ue,0,0))}if(k%2===0||k===C)for(let Q of[-1.1,1.1])l.box(m,-2.52,Q,M*5,.16,.7,{kind:3})}l.box(.5,-1.8,0,1,.12,3.1,{kind:1});for(let k of[-1.42,1.42])l.box(.5,-1.72,k,1,.04,.08,{kind:2});for(let k of[-2.1,2.1])l.box(.5,-1.05,k,1,.08,.08,{kind:0});return l.build()})(),ut=R(new e.MeshStandardMaterial({color:13814462,roughness:.4,metalness:.55,envMap:r,envMapIntensity:.7}),"rib",l=>{l.vertexShader=`attribute float kind; varying float vKind;
`+l.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vKind = kind;`),l.fragmentShader=`uniform float night; varying float vKind;
`+l.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      diffuseColor.rgb *= vKind > 0.5 && vKind < 1.5 ? vec3(0.55, 0.5, 0.45) : (vKind > 2.5 ? vec3(0.45, 0.4, 0.36) : vec3(1.));`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1., 0.72, 0.45) * step(1.5, vKind) * (1. - step(2.5, vKind)) * (0.2 + 3. * night);`).replace("#include <lights_fragment_maps>",Yo)});[ge,Z,he,Pe,we,Ke,T,w,K,E,de,et,at,ct,wt,zt].forEach(l=>l.computeBoundingSphere()),Object.assign(z,{habShell:p(ge),habGlass:p(Z),habFrame:p(we),ringPad:p(T),skirt:p(K),shed:p(E),tube:p(de),rib:p(et),bigDome:{lattice:p(at),glass:p(ct),glow:p($e),interior:p(wt),base:p(zt)}});function tt(l){[...g,He].forEach(C=>{"envMap"in C&&C!==Tt&&C!==x&&C!==Vt&&(C.envMap=l,C.needsUpdate=!0)})}return{night:c,tris:z,setEnv:tt,habShellGeo:ge,habShellMat:me,habShellDepthMat:Y,habShellGeoHi:he,habShellMatFar:X,habGlassGeo:Z,habGlassMat:O,habGlassGeoHi:Pe,habGlassMatFar:A,habFrameGeo:we,habFrameMat:W,habFrameDepthMat:ae,habFrameGeoFar:Ke,ringPadGeo:T,ringPadGeoFar:w,ringPadMat:x,skirtGeo:K,skirtMat:N,bigDome:Lt,shedGeo:E,shedMat:De,shedDepthMat:le,tubeGeo:de,tubeMat:He,ribGeo:et,ribMat:ut}}var go={x:0,y:-6e3,z:0},wn=.1,ao={land:[[55,-150],[15,-168]],build:[-25,-100]},hi=`
float h3(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}`,Dc=`
float n3(vec3 x){vec3 i=floor(x);vec3 f=fract(x);f=f*f*(3.0-2.0*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n3(p);p*=2.03;a*=.5;}return v;}`,zc=`
vec2 zOff(float z){ return z * vec2(7.31, 3.17); }
float fbm(vec3 p){ return nzFbm(p.xy + zOff(p.z), 0.); }`;function di({THREE:e,renderer:t,scene:r,cam:s,planets:a,sunLight:c,ambient:z,hemi:g,files:F,HIGH:p,lateRockets:V,lodPath:B,nz:v=null}){let h=new e.Vector3(go.x,go.y,go.z),f=!!v&&ya,I=hi+(v?"":Dc),R=F.dtmN||512,ce=new e.Group;ce.position.copy(h),ce.visible=!1,r.add(ce),c.castShadow=!0;{let Ve=c.shadow,we=Ve.camera;Ve.mapSize.set(p?4096:2048,p?2048:1024),Ve.bias=-5e-4,Ve.normalBias=.35,we.left=-390,we.right=390,we.near=60,we.far=1300}r.fog=new e.Fog(0,1e8,1e9);let se=(()=>{let Ve=7;return()=>(Ve=Ve*16807%2147483647)/2147483647})(),j=new e.Vector3,L=0,ne=null,te=null,J=Promise.all([import("./rockets-UFHSZPE3.js"),import("./foot-model-starship-YAY5VX4O.js"),import("./foot-model-kit-W4SB7ESC.js")]).then(([Ve,we,Ke])=>te={createRockets:Ve.createRockets,foot:{buildStarships:we.buildStarships,mergeAll:Ke.mergeAll,steel:{STEEL_FLAT:we.STEEL_FLAT,steelUniforms:we.steelUniforms,steelShader:we.steelShader}}}).catch(Ve=>console.warn("film rockets:",Ve)),Me={tDtm:{value:null},tHi:{value:null},tCtx:{value:null},uOn:{value:new e.Vector3(0,0,0)},uHB0:{value:0},tMars:a.mars.material.uniforms.tMap},ze=a.air&&a.air.uniforms.dome||{uSun:{value:new e.Vector3(0,1,0)},uK:{value:1},uAmb:{value:1},uOrigin:{value:h.clone()}},ke=[0,0,0],H=500;{let Ve=(we,Ke,Fe)=>{let We=new e.DataTexture(new Uint8Array([we,Ke,Fe,255]),1,1);return We.needsUpdate=!0,We};Me.tDtm.value=Ve(128,0,0),Me.tHi.value=Ve(128,128,128),Me.tCtx.value=Ve(128,128,128)}function Se(Ve){let we=new e.WebGLRenderTarget(4,1,{depthBuffer:!1,minFilter:e.NearestFilter,magFilter:e.NearestFilter,generateMipmaps:!1}),Ke=new e.ShaderMaterial({uniforms:{tDtm:{value:Ve}},toneMapped:!1,depthTest:!1,depthWrite:!1,vertexShader:"void main(){ gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:`uniform sampler2D tDtm; void main(){ float k=floor(gl_FragCoord.x); vec2 o=vec2(mod(k,2.),floor(k*.5));
      vec2 uv=(vec2(${R/2-.5})+o)/${R}.; gl_FragColor=texture2D(tDtm,vec2(uv.x*.5+.5,uv.y)); }`}),Fe=new e.Mesh(new e.PlaneGeometry(2,2),Ke),We=new e.Scene;Fe.frustumCulled=!1,We.add(Fe);let me=new Uint8Array(16),X=t.getRenderTarget();t.setRenderTarget(we),t.render(We,s),t.readRenderTargetPixels(we,0,0,4,1,me),t.setRenderTarget(X),we.dispose(),Ke.dispose(),Fe.geometry.dispose();let b=A=>(me[A*4]*256+me[A*4+1])/65535;return-2664.712+352.3924*(((b(0)+b(1))/2+(b(2)+b(3))/2)/2)}let G=null;function ge(){if(G)return G;let Ve=t.capabilities.getMaxAnisotropy(),we=Fe=>{try{t.initTexture(Fe)}catch{}},Ke=(Fe,We,me)=>new Promise(X=>{if(!Fe)return X();Do(e,Fe,{flipY:!0}).then(b=>{me(b),we(b),ke[We]=performance.now(),X()},()=>X())});return G=Promise.all([Ke(F.dtm,0,Fe=>{Fe.colorSpace=e.NoColorSpace,Fe.magFilter=Fe.minFilter=e.NearestFilter,Fe.generateMipmaps=!1,Fe.flipY=!0,Me.tDtm.value=Fe,Me.uHB0.value=Se(Fe)}),Ke(F.hiBump,1,Fe=>{Fe.colorSpace=e.NoColorSpace,Fe.anisotropy=Ve,Me.tHi.value=Fe}),Ke(F.ctxBump,2,Fe=>{Fe.colorSpace=e.NoColorSpace,Fe.anisotropy=Ve,Me.tCtx.value=Fe})])}let Z=()=>{let Ve=performance.now(),we=Ke=>Ke?pt(Ve-Ke,0,H):0;Me.uOn.value.set(we(ke[0]),we(ke[1]),we(ke[2]))};function*he(){ge();let Ve=`
uniform sampler2D tDtm, tHi, tCtx, tMars; uniform vec3 uOn; uniform float uHB0; // uHB0 = hB(vec2(0.)), read back once after the DTM loads
// 16-bit heights live in R (hi byte) and G (lo byte); filter by hand so the bytes never blend across a carry
float dtmTap(vec2 uv, float side){ vec2 t=vec2(uv.x*.5+side*.5, uv.y); vec4 c=texture2D(tDtm,t); return (c.r*255.*256.+c.g*255.)/65535.; }
float dtmBil(vec2 uv, float side){ vec2 p=uv*${R}.-.5, f=fract(p), i=floor(p);
  float a=dtmTap((i+vec2(.5,.5))/${R}.,side), b=dtmTap((i+vec2(1.5,.5))/${R}.,side), c=dtmTap((i+vec2(.5,1.5))/${R}.,side), d=dtmTap((i+vec2(1.5,1.5))/${R}.,side);
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float hA(vec2 p){ return -2621.547+62.5074*dtmBil(vec2(p.x/1600.+.5,.5-p.y/1600.),0.); }   // HiRISE DTM, metres (areoid)
float hB(vec2 p){ return -2664.712+352.3924*dtmBil(vec2(p.x/12000.+.5,.5-p.y/12000.),1.); } // CTX DTM
float terrH(vec2 p){
  float b=hB(p), a=hA(p), wa=1.-smoothstep(560.,780.,max(abs(p.x),abs(p.y)));
  float h=mix(b,a,wa)-uHB0;
  float d=length(p);
  return uOn.x*h*smoothstep(330.,620.,d)            // the city's graded pad eases back into the real ground
    *(1.-smoothstep(JF0,JF1,d));                      // and the far band flattens onto the sky dome's ground (no step at the mesh edge)
}`,we=`const float JF0=3300., JF1=4400.;
`;{let U=p?420:210,oe=U+1,ye=9e3,Ye=ye/U,Oe=new Float32Array(oe*oe*3),ft=new Uint32Array(U*U*6);for(let Dt=0,jt=0;Dt<oe;Dt++){let Re=-ye/2+Dt*Ye;for(let Xe=0;Xe<oe;Xe++,jt+=3)Oe[jt]=-ye/2+Xe*Ye,Oe[jt+2]=Re}for(let Dt=0,jt=0;Dt<U;Dt++)for(let Re=0;Re<U;Re++,jt+=6){let Xe=Re+oe*Dt,It=Xe+oe,fe=It+1,pe=Xe+1;ft[jt]=Xe,ft[jt+1]=It,ft[jt+2]=pe,ft[jt+3]=It,ft[jt+4]=fe,ft[jt+5]=pe}let Ut=new e.BufferGeometry;Ut.setIndex(new e.BufferAttribute(ft,1)),Ut.setAttribute("position",new e.BufferAttribute(Oe,3)),Ut.boundingSphere=new e.Sphere(new e.Vector3,ye*.7072),Ut.boundingBox=new e.Box3(new e.Vector3(-ye/2,0,-ye/2),new e.Vector3(ye/2,0,ye/2));let Jt=new e.MeshStandardMaterial({roughness:.95,metalness:0});Jt.customProgramCacheKey=()=>"jezeroTerrain",Jt.onBeforeCompile=Dt=>{Object.assign(Dt.uniforms,Me),v&&(Dt.uniforms.tNz={value:v},f&&(Dt.uniforms.uRoll=ir)),Object.assign(Dt.uniforms,{uJSun:ze.uSun,uJK:ze.uK,uJAmb:ze.uAmb,uJOrigin:ze.uOrigin}),Dt.vertexShader=we+Ve+(f?lr:"")+`
varying vec3 vTP; varying vec3 vTN;
`+Dt.vertexShader.replace("#include <beginnormal_vertex>",`vec3 objectNormal; { vec2 p=position.xz; float e=8.;
          ${f?`// the four normal taps are one loop: terrH (two DTM bilinear reads of 4 taps each) is compiled once, not four times
          vec4 th=vec4(0.);
          for(int i=0;i<min(4,uRoll);i++){ float v=terrH(p+(i==0?vec2(e,0.):i==1?vec2(-e,0.):i==2?vec2(0.,e):vec2(0.,-e))); if(i==0) th.x=v; else if(i==1) th.y=v; else if(i==2) th.z=v; else th.w=v; }
          objectNormal=normalize(vec3(-(th.x-th.y)/(2.*e),1.,-(th.z-th.w)/(2.*e)));`:"objectNormal=normalize(vec3(-(terrH(p+vec2(e,0.))-terrH(p-vec2(e,0.)))/(2.*e),1.,-(terrH(p+vec2(0.,e))-terrH(p-vec2(0.,e)))/(2.*e)));"} vTN=objectNormal; }
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3( tangent.xyz );
        #endif`).replace("#include <begin_vertex>",`#include <begin_vertex>
transformed.y+=terrH(position.xz)-dot(position.xz,position.xz)/(2.*3389500.); vTP=transformed;`),Dt.fragmentShader=we+Ve+`
varying vec3 vTP; varying vec3 vTN;
uniform vec3 uJSun, uJOrigin; uniform float uJK, uJAmb;
`+I+cn(!!v,f)+(v?zc:"")+`
      // greyscale orbital images -> height for shading only
      float bumpL(vec2 p){ float a=uOn.y*(1.-smoothstep(640.,790.,max(abs(p.x),abs(p.y)))), b=uOn.z*(1.-smoothstep(5000.,5900.,max(abs(p.x),abs(p.y))));
        float hb=texture2D(tCtx,vec2(p.x/12000.+.5,.5-p.y/12000.)).r, ha=texture2D(tHi,vec2(p.x/1600.+.5,.5-p.y/1600.)).r;
        return mix(.5,mix(hb,ha,a),max(a,b)); }
      // fbm with each octave faded to its mean once it nears a pixel (fw = base-octave cycles per pixel): no far shimmer
      ${v?"float fbmBL(vec3 p, float fw){ return mix(.484, nzFbm(p.xy + zOff(p.z), fw), 1.-smoothstep(.3,.6,fw)); }":"float fbmBL(vec3 p, float fw){ float v=0.,a=.5; for(int i=0;i<5;i++){ float k=1.-smoothstep(.3,.6,fw); v+=a*(k>0.? mix(.5,n3(p),k) : .5); p*=2.03; fw*=2.03; a*=.5; } return v; }"}
      vec3 tA; float tR;
    `+Dt.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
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
          normal=normalize(normal+(viewMatrix*vec4(-gx*k*.1,0.,-gz*k*.1,0.)).xyz); }`)};let kt=new e.Mesh(Ut,Jt);kt.receiveShadow=!0,ce.add(kt)}let Ke={sunDir:{value:new e.Vector3},night:{value:0}},Fe=new e.Mesh(new e.SphereGeometry(7e3,48,24),new e.ShaderMaterial({side:e.BackSide,depthWrite:!1,fog:!1,uniforms:Ke,vertexShader:"varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`uniform vec3 sunDir; uniform float night; varying vec3 vD; ${hi}
  void main(){ float e=clamp(vD.y,0.,1.), sd=max(dot(vD,sunDir),0.);
    vec3 dayC=mix(vec3(0.78,0.54,0.36),vec3(0.36,0.22,0.15),pow(e,0.6));
    vec3 duskC=mix(vec3(0.2,0.14,0.13),vec3(0.015,0.015,0.03),pow(e,0.45));
    vec3 c=mix(dayC,duskC,night)+vec3(0.3,0.5,0.9)*pow(sd,22.)*(0.2+night*0.55)+vec3(0.5,0.6,0.8)*pow(sd,160.)*0.6;
    c+=vec3(0.9)*step(0.9975,h3(floor(vD*500.)))*smoothstep(0.5,1.,night)*smoothstep(0.05,0.3,e);
    gl_FragColor=vec4(c,1.); }`}));ce.add(Fe),yield;let We=[62,132,204],me=8,X=[[0,0,20,.02]],b=[];for(let U=0;U<4;U++){let oe=Math.PI/8+U*Math.PI/2;X.push([Math.cos(oe)*96,Math.sin(oe)*96,15,.26+U*.08]),b.push(oe)}let O=(U,oe)=>Math.abs(((U-oe)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI),A=[],W=[];for(let U=34;U<238;U+=14){let oe=U*.11;for(;oe<U*.11+Math.PI*2-.05;){let ye=Math.min(6.6,2.6+se()*3.2+5*Math.exp(-U/70)),Ye=Math.cos(oe)*U,Oe=Math.sin(oe)*U,ft=[...Array(me)].some((kt,Dt)=>O(oe,Dt*Math.PI/4)*U<ye+4),Ut=U<86&&b.some(kt=>O(oe,kt)*U<ye+3.5);if(!(ft||Ut||We.some(kt=>Math.abs(U-kt)<ye+3.5)||X.some(([kt,Dt,jt])=>Math.hypot(Ye-kt,Oe-Dt)<jt+ye+3))&&se()>.1){let kt=.06+U/238*.58+se()*.08;U>175&&se()<.28?W.push({x:Ye,z:Oe,w:8+se()*4,d:5,h:2.5+se()*2.5,rot:oe,bt:kt}):A.push({x:Ye,z:Oe,r:ye,ys:.72+se()*.35,rot:se()*6.28,bt:kt,seed:se()*50})}oe+=(2*ye+2.6)/U}}let Y={night:{value:0}},ae=ui({THREE:e,renderer:t});yield;let D=fi({THREE:e,renderer:t,envMap:ae,frameDetail:"low"});yield,A.forEach(U=>U.col=new e.Color().setHSL(.08,.06+se()*.06,.72+se()*.16)),W.forEach(U=>U.col=new e.Color().setHSL(.07,.08,.55+se()*.15));let T=(U,oe)=>U.bt-oe.bt,w=[...A].sort(T),x=[...W].sort(T);p||w.forEach((U,oe)=>U.skip=oe%2===1),w.forEach(U=>{(ao.land.some(([oe,ye])=>Math.hypot(U.x-oe,U.z-ye)<U.r+16)||Math.hypot(U.x-ao.build[0],U.z-ao.build[1])<U.r+30)&&(U.skip=!0)});let K=w.filter(U=>!U.skip),N=.028,E=B?B():[];K.forEach(U=>{let oe=1/0;for(let ye of E)oe=Math.min(oe,Math.hypot(ye.x-U.x,ye.y,ye.z-U.z));U.near=!E.length||U.r/oe>N});let $=(U,oe)=>{let ye=Math.max(1,U.length),Ye=(ft,Ut)=>{let Jt=new e.InstancedMesh(ft,Ut,ye);return Jt.count=0,Jt},Oe={list:U,shell:Ye(oe?D.habShellGeoHi:D.habShellGeo,oe?D.habShellMat:D.habShellMatFar),glass:Ye(oe?D.habGlassGeoHi:D.habGlassGeo,oe?D.habGlassMat:D.habGlassMatFar),frame:Ye(oe?D.habFrameGeo:D.habFrameGeoFar,D.habFrameMat),pad:Ye(oe?D.ringPadGeo:D.ringPadGeoFar,D.ringPadMat)};return Oe.shell.customDepthMaterial=D.habShellDepthMat,Oe.glass.receiveShadow=Oe.frame.receiveShadow=!0,Oe.frame.castShadow=!1,Oe.shell.castShadow=Oe.shell.receiveShadow=Oe.pad.castShadow=Oe.pad.receiveShadow=!0,U.forEach((ft,Ut)=>Oe.shell.setColorAt(Ut,ft.col)),Oe},xe=[$(K.filter(U=>U.near),!0),$(K.filter(U=>!U.near),!1)],De=new e.InstancedMesh(D.skirtGeo,D.skirtMat,K.length),le=new e.InstancedMesh(D.shedGeo,D.shedMat,W.length);le.customDepthMaterial=D.shedDepthMat,x.forEach((U,oe)=>le.setColorAt(oe,U.col));let Le=U=>new e.Sphere(new e.Vector3(0,10,0),U),ve=xe.flatMap(U=>[U.shell,U.glass,U.frame,U.pad]);[...ve,De,le].forEach(U=>U.boundingSphere=Le(270)),yield,ce.add(...ve,De,le),le.castShadow=le.receiveShadow=!0;let at=[],ct=[],$e=[];We.forEach(U=>{let oe=[];for(let ye=0;ye<=200;ye++){let Ye=ye/200*Math.PI*2;if(oe.push(new e.Vector3(Math.cos(Ye)*U,.4,Math.sin(Ye)*U)),ye%2===0)for(let Oe of[-2.6,2.6])at.push(Math.cos(Ye)*(U+Oe),1.6,Math.sin(Ye)*(U+Oe)),ct.push(.04+U/236*.55+ye/200*.08)}$e.push([oe,.02+U/236*.55])});for(let U=0;U<me;U++){let oe=U*Math.PI/4,ye=[new e.Vector3(Math.cos(oe)*20,.4,Math.sin(oe)*20),new e.Vector3(Math.cos(oe)*250,.4,Math.sin(oe)*250)];$e.push([ye,0]);for(let Ye=24;Ye<250;Ye+=4)for(let Oe of[-3,3])at.push(Math.cos(oe)*Ye+Math.cos(oe+1.5708)*Oe,1.6,Math.sin(oe)*Ye+Math.sin(oe+1.5708)*Oe),ct.push(.02+Ye/250*.62)}let wt=$e.map(([U,oe])=>{let ye=new e.Line(new e.BufferGeometry().setFromPoints(U),new e.LineBasicMaterial({color:16756848,transparent:!0,opacity:0}));return ye.userData.bt=oe,ce.add(ye),ye}),zt={g:{value:0},night:{value:0},t:{value:0}},Ct=(U,oe)=>new e.ShaderMaterial({transparent:!0,depthWrite:!1,blending:e.AdditiveBlending,uniforms:zt,vertexShader:U,fragmentShader:oe}),Vt="varying vec3 vC; varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vC*vA*smoothstep(.5,.05,d)*2.4,1.); }";{let U=new e.BufferGeometry;U.setAttribute("position",new e.Float32BufferAttribute(at,3)),U.setAttribute("bt",new e.Float32BufferAttribute(ct,1)),ce.add(new e.Points(U,Ct("attribute float bt; uniform float g; uniform float night; varying vec3 vC; varying float vA; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vC=vec3(1.,0.66,0.3); vA=smoothstep(bt,bt+0.025,g)*(0.15+0.85*night); gl_PointSize=clamp(520./-mv.z,1.2,6.); gl_Position=projectionMatrix*mv; }",Vt)))}{let U=[],oe=[];A.filter(Ye=>Ye.r>5).forEach(Ye=>{let Oe=se();Ye.skip||(U.push(Ye.x,Ye.r*Ye.ys+.6,Ye.z),oe.push(Ye.bt+.16,Oe))});let ye=new e.BufferGeometry;ye.setAttribute("position",new e.Float32BufferAttribute(U,3)),ye.setAttribute("bs",new e.Float32BufferAttribute(oe,2)),ce.add(new e.Points(ye,Ct("attribute vec2 bs; uniform float g; uniform float t; uniform float night; varying vec3 vC; varying float vA; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vC=vec3(1.,0.12,0.06); vA=step(bs.x,g)*step(0.55,fract(t*0.7+bs.y))*(0.3+0.7*night)*1.6; gl_PointSize=clamp(900./-mv.z,2.,9.); gl_Position=projectionMatrix*mv; }",Vt)))}let Tt=new e.SphereGeometry(1,32,14,0,Math.PI*2,0,Math.PI/2),Lt=X.map(([U,oe,ye,Ye])=>{let Oe=D.bigDome();return Oe.position.set(U,0,oe),Oe.scale.setScalar(ye),ce.add(Oe),{g:Oe,lattice:Oe.getObjectByName("lattice"),glass:Oe.getObjectByName("glass"),glow:Oe.getObjectByName("glow"),bt:Ye}}),ie=b.map((U,oe)=>{let ye=new e.Group;ye.position.set(Math.cos(U)*19,2.6,Math.sin(U)*19),ye.rotation.y=-U;let Ye=new e.Mesh(D.ribGeo,D.ribMat);return Ye.castShadow=Ye.receiveShadow=!0,ye.add(new e.Mesh(D.tubeGeo,D.tubeMat),Ye),ce.add(ye),{g:ye,bt:.12+oe*.07}}),de=[];for(let U=262;U<345;U+=4.2)for(let oe=.25;oe<1.35;oe+=3.2/U)de.push({x:Math.cos(oe)*U,z:Math.sin(oe)*U,bt:.22+(U-262)/83*.22+(oe-.25)*.12});de.sort(T);let He=new e.InstancedMesh(new e.BoxGeometry(3,.1,2.2).translate(0,1.2,0),new e.MeshStandardMaterial({color:1451068,metalness:.85,roughness:.22,emissive:330260}),de.length);He.castShadow=He.receiveShadow=!0,He.boundingSphere=Le(360),ce.add(He),yield;let et=new e.MeshStandardMaterial({color:15770458,emissive:3807744,roughness:.6}),ut=A.filter(U=>U.r>4.2&&!U.skip),tt=ut.filter((U,oe)=>oe%Math.max(1,Math.floor(ut.length/20))===3).slice(0,20).map((U,oe)=>{let ye=new e.Group;ye.position.set(U.x+U.r+2,0,U.z+2);let Ye=Math.max(22,U.r*U.ys+16),Oe=new e.Mesh(new e.BoxGeometry(1,Ye,1).translate(0,Ye/2,0),et),ft=new e.Group;return ft.position.y=Ye,ft.add(new e.Mesh(new e.BoxGeometry(30,.8,.8).translate(8,0,0),et),new e.Mesh(new e.BoxGeometry(3,2.2,2).translate(-6,-.8,0),et),new e.Mesh(new e.BoxGeometry(.08,10,.08).translate(18,-5,0),et)),ye.add(Oe,ft),ye.traverse(Ut=>{Ut.isMesh&&(Ut.castShadow=!0)}),ce.add(ye),{g:ye,jib:ft,bt:U.bt,ph:oe*1.7}}),l=null,C=(U=!0)=>l=te.createRockets({THREE:e,foot:te.foot,colony:ce,envMap:ae,high:p,sites:ao,light:U});yield,te?C():J.then(()=>{te&&(C(!1),V(l))}),yield;let M=bs({THREE:e,colony:ce,layout:li({high:p,rockets:!0}),envMap:ae,high:p,arrive:wn,hideLines:wt,solar:He}),S=-1,d=new e.Matrix4,k=new e.Quaternion,m=new e.Vector3(0,1,0),q=new e.Vector3,ee=new e.Vector3,Q=new e.Quaternion,_=new e.Color,be=new e.Color(.78,.54,.36),nt=new e.Color(.2,.14,.13),je=new e.Quaternion().setFromEuler(new e.Euler(0,0,.5)),Ue=(U,oe)=>{let ye=0;for(;ye<U.length&&U[ye].bt<oe;)ye++;return ye},Ce=e.MathUtils.degToRad(.1),Te=new e.Color(16773596),ue=new e.Color(1,.66,.42),Ae=new e.Vector3,qe=new e.Vector3,At=new e.Vector3,bt=new e.Vector3,Wt=new e.Vector3,wo=1;function So(){let U=l&&l.launch,oe=U?U.light.k:0;Ae.copy(j),oe>.001&&(Wt.copy(U.light.pos),Wt.y=Math.max(Wt.y,4),Ae.lerp(Wt.normalize(),pt(oe,0,1))),Ae.y=Math.max(Ae.y,.035),Ae.normalize();let ye=Math.round(Math.asin(Ae.y)/Ce)*Ce,Ye=Math.round(Math.atan2(Ae.x,Ae.z)/Ce)*Ce;if(Ae.set(Math.cos(ye)*Math.sin(Ye),Math.sin(ye),Math.cos(ye)*Math.cos(Ye)),c.color.copy(Te).lerp(ue,oe),c.intensity=e.MathUtils.lerp(wo,.28*(U?U.light.i:0),oe),Ae.equals(qe))return!1;qe.copy(Ae);let Oe=c.shadow.camera,ft=390*Math.max(Ae.y,.06)+80;return Oe.top!==ft&&(Oe.top=ft,Oe.bottom=-ft,Oe.updateProjectionMatrix()),fr(c,h,Ae,600,At,bt),!0}function eo(U,oe,ye=U){Z();let Ye=Math.min(U,1),Oe=Math.max(0,(Ye-wn)/(1-wn)),ft=L=pt(Oe,.35,.95),Ut=e.MathUtils.lerp(.34,-.05,pt(Oe,.05,1));Fe.visible=!1,j.set(-Math.cos(Ut),Math.sin(Ut),-Math.cos(Ut)*.22).normalize(),Ke.sunDir.value.copy(j),Ke.night.value=ft,zt.g.value=Oe,zt.night.value=ft,zt.t.value=oe,Y.night.value=ft,D.night.value=ft,r.fog.color.copy(_.copy(be).lerp(nt,ft)),r.fog.near=500,r.fog.far=4200,wo=e.MathUtils.lerp(2.2,.1,ft),z.intensity=e.MathUtils.lerp(.5,.1,ft),g.intensity=e.MathUtils.lerp(1.5,.12,ft),g.color.copy(_),a.air&&a.air.hemi&&a.air.hemi(g.color),D.tubeMat.emissiveIntensity=ft*.35,l&&l.update(ye,oe,ft),M.update(Oe,oe,ft,Ye);for(let Re=0;Re<tt.length;Re++){let Xe=tt[Re];Xe.jib.rotation.y=Xe.ph+Oe*46+oe*.15}let Jt=So();if(Math.abs(Ye-S)<1e-4)return Jt;S=Ye;for(let Re=0;Re<xe.length;Re++){let Xe=xe[Re],It=Xe.list,fe=Ue(It,Oe),pe=Ue(It,Oe-.02),Qe=Ue(It,Oe-.07);for(let rt=0;rt<fe;rt++){let Ne=It[rt],yt=co((Oe-Ne.bt)/.03),vt=co((Oe-Ne.bt-.02)/.06),qt=co((Oe-Ne.bt-.07)/.08);k.setFromAxisAngle(m,Ne.rot),d.compose(q.set(Ne.x,0,Ne.z),k,ee.set(Ne.r,yt,Ne.r)),Xe.pad.setMatrixAt(rt,d),rt<pe&&(d.compose(q.set(Ne.x,.45,Ne.z),k,ee.set(Ne.r*1.015,Ne.r*Ne.ys*vt*1.015,Ne.r*1.015)),Xe.frame.setMatrixAt(rt,d)),rt<Qe&&(d.compose(q.set(Ne.x,.45,Ne.z),k,ee.set(Ne.r,Ne.r*Ne.ys*qt,Ne.r)),Xe.shell.setMatrixAt(rt,d),Xe.glass.setMatrixAt(rt,d))}Xe.pad.count=fe,Xe.frame.count=pe,Xe.shell.count=Xe.glass.count=Qe,Xe.shell.instanceMatrix.needsUpdate=Xe.glass.instanceMatrix.needsUpdate=Xe.frame.instanceMatrix.needsUpdate=Xe.pad.instanceMatrix.needsUpdate=!0}let kt=Ue(K,Oe);for(let Re=0;Re<kt;Re++){let Xe=K[Re];k.setFromAxisAngle(m,Xe.rot),d.compose(q.set(Xe.x,0,Xe.z),k,ee.set(Xe.r,co((Oe-Xe.bt)/.03),Xe.r)),De.setMatrixAt(Re,d)}De.count=kt;let Dt=Ue(x,Oe-.04);for(let Re=0;Re<Dt;Re++){let Xe=x[Re],It=co((Oe-Xe.bt-.04)/.07);k.setFromAxisAngle(m,-Xe.rot),d.compose(q.set(Xe.x,0,Xe.z),k,ee.set(Xe.w,Xe.h*It,Xe.d)),le.setMatrixAt(Re,d)}le.count=Dt,De.instanceMatrix.needsUpdate=le.instanceMatrix.needsUpdate=!0;let jt=Ue(de,Oe);for(let Re=0;Re<jt;Re++){let Xe=de[Re],It=co((Oe-Xe.bt)/.04);d.compose(q.set(Xe.x,0,Xe.z),je,ee.set(1,It,1)),He.setMatrixAt(Re,d)}return He.count=jt,He.instanceMatrix.needsUpdate=!0,wt.forEach(Re=>Re.material.opacity=pt(Oe,Re.userData.bt,Re.userData.bt+.06)*(.15+.85*ft)),Lt.forEach(Re=>{let Xe=co((Oe-Re.bt)/.1),It=pt(Oe,Re.bt+.1,Re.bt+.18);Re.lattice.scale.set(1,Math.max(.001,Xe),1),Re.g.visible=Xe>0,Re.glass.material.opacity=It*.28,Re.glow.material.opacity=It*ft*.28}),ie.forEach(Re=>{let Xe=co((Oe-Re.bt)/.08);Re.g.scale.set(Math.max(.001,Xe*62),1,1),Re.g.visible=Xe>0}),tt.forEach(Re=>{let Xe=Math.min(co((Oe-Re.bt+.08)/.04),1-co((Oe-Re.bt-.2)/.04));Re.g.scale.set(1,Math.max(.001,Xe),1),Re.g.visible=Xe>.01}),!0}ne={build:eo,cranes:tt,get rockets(){return l}}}let Pe=null;function Ze(){return ne?!0:(Pe=Pe||he(),Pe.next().done)}function Ge(){for(;!Ze(););}return{group:ce,step:Ze,ensure:Ge,loadMaps:ge,rockReady:J,get api(){return ne},get sun(){return j},get night(){return L},get done(){return!!ne}}}var bn={grade:{exposure:-.7,contrast:1.08,saturation:.96,warmth:.12,tint:.01,lift:.005,gamma:.98,gain:1.11},lens:{bloomStrength:.89,bloomThreshold:1.26,vignette:.61,grain:.084},beats:{austin:{exposure:.11,warmth:.62},space:{exposure:1.1,warmth:-.53},marsOrbit:{exposure:.76,warmth:.09},colony:{exposure:.45,warmth:.69}}};var Mn=[{pr:.75,post:0,trails:!1,shadow:1024,every:3,keep:.4},{pr:1,post:1,trails:!1,shadow:2048,every:2,keep:.6},{pr:1,post:2,trails:!0,shadow:2048,every:1,keep:1},{pr:1,post:3,trails:!0,shadow:4096,every:1,keep:1},{pr:1.25,post:3,trails:!0,shadow:4096,every:1,keep:1},{pr:1.5,post:3,trails:!0,shadow:4096,every:1,keep:1}],mi=Mn.length-1,vi=14,Pc=9,yn=20,Lc=250,kc=3,xo=40,Fc=1500,Oc=4e3,Bc=15e3,Nc=6e4,Vc=600,pi=33;function gi({high:e=!0,top:t=null,start:r=null,apply:s,hold:a=()=>!1,holdUp:c=()=>!1,capOK:z=()=>!1,gpu:g=()=>null}={}){let p=(typeof location<"u"?new URLSearchParams(location.search):new URLSearchParams).get("perf"),V=p==="log"||Ht,B=p==="off"||ls,v=/^[0-5]$/.test(p||"")?+p:null,h=t!=null?Math.max(0,Math.min(mi,t)):e?mi:2,f=v??(r!=null?Math.max(0,Math.min(h,r)):h),I=h,R=0,ce=0,se=0,j=0,L=-1e9,ne=0,te=-1,J=new Float32Array(xo),Me=new Float32Array(xo),ze=0,ke=0,H=0,Se=0,G=0,ge=0,Z={level:f,ceil:I,p90:0,med:0,steps:0,gpu:null,capped:!1,coarse:!1},he=(...b)=>{V&&console.log("[film perf]",...b)},Pe=new Float32Array(8),Ze=0,Ge=0,Ve=0,we=-1e9,Ke=!1;function Fe(b){if(Ve++,b<2&&(we=Ve),Ke=Ve-we<120,!Ke)return Ze=0,b;if(Pe[Ge]=b,Ge=Ge+1&7,Ze<8&&Ze++,Ze<8)return null;let O=0,A=1e9;for(let W=0;W<8;W++)O+=Pe[W],Pe[W]>=2&&Pe[W]<A&&(A=Pe[W]);return A>=50?null:O/8}function We(b,O){b=Math.max(0,Math.min(I,b)),b!==f&&(b<f&&R-L<Bc&&(I=f-1,ne=R,L=-1e9,he("ceiling",I)),b>f&&(L=R),f=b,se=R+Fc,j=0,ze=0,ke=0,H=0,Se=0,Z.steps++,he("level",b,O,"gpu",Z.gpu,"med",Z.med,"coarse",Z.coarse),me(O))}function me(b=""){te!==f&&(te=f,Z.level=f,Z.ceil=I,s(Mn[f],f,/^(emergency|sustained|pinned|start)/.test(b)))}function X(b){if(te<0&&me("start"),B||v!=null)return;if(R+=Math.min(b,100),ge>0){ge--,ze=0,ke=0,H=0,Se=0,G=0,j=0;return}if(b>Lc){ce=R,++G>=8&&f>0&&(G=0,We(f-1,"sustained stalls"));return}if(G=0,R-ce<Vc||(b=Fe(b),b==null))return;if(ze===xo){let D=J[ke];D>yn&&H--,D>pi&&Se--}else ze++;if(J[ke]=b,ke=(ke+1)%xo,b>yn&&H++,b>pi&&Se++,ze<xo)return;Me.set(J),Me.sort();let O=Me[Math.floor(xo*.9)],A=Me[Math.floor(xo*.1)];Z.p90=+O.toFixed(1),Z.med=+Me[xo>>1].toFixed(1),Z.coarse=Ke;let W=z()&&A>25&&O-A<3;Z.capped=W;let Y=g(),ae=Y!=null&&isFinite(Y);if(Z.gpu=ae?+Y.toFixed(1):null,W&&!ae&&f<=h-1){j=0;return}if(Se>xo*.6&&f>0&&(!ae||Y>vi)){We(f-1,"emergency p90 "+O.toFixed(1));return}if(I<h&&R-ne>Nc&&(I=h,Z.ceil=I,he("ceiling lifted")),!(R<se||a())){if(ae?Y>vi:O>yn||H>xo*.12){We(f-1,"p90 "+O.toFixed(1)+" misses "+H+" gpu "+Z.gpu+" capped "+W);return}f<I&&(ae?Y<Pc&&(W||H===0&&O<17.6):H===0&&O<17.6)&&!c()?j?R-j>Oc&&We(f+1,"headroom p90 "+O.toFixed(1)):j=R:j=0}}return{frame:X,LADDER:Mn,get level(){return f},get ceil(){return I},get state(){return Z},pin(b){b!=null&&(I=h,We(Math.max(0,Math.min(h,b)),"pinned"))},warm(){ge=kc+1,ze=0,ke=0,H=0,Se=0,G=0,j=0},reset(){ze=0,ke=0,H=0,Se=0,ce=R}}}var Uc=.14,Ic=.175,Sn=48/157.5,ia=[.04,.12,.32,.4],xi=.3,Fo=1.12,wi=.03,bi=.4,Gc=.6,yi=-.02,Tc=[[-1,-.9],[-.3,-.1],[.43,.49]],Mi=(e,t,r,s,a)=>gt(gt(gt(e.austin[t],e.space[t],r),e.marsOrbit[t],s),e.colony[t],a);function Pu({THREE:e,host:t,section:r,scenes:s,sol:a,quality:c,files:z}){let g=c==="high",F=new URLSearchParams(location.search).get("touch"),p=!g&&(F?F==="1":matchMedia("(pointer: coarse)").matches),V=[.75,1,1.25,1.5,1.75,2],B=Math.min(g?1.5:p?2:1,ms),v=new e.WebGLRenderer({antialias:!1,powerPreference:"high-performance"});v.setPixelRatio(Math.min(devicePixelRatio,B));let h=Math.max(1,t.clientWidth),f=Math.max(1,t.clientHeight);v.setSize(h,f,!1),v.toneMapping=e.ACESFilmicToneMapping,v.toneMappingExposure=1.05,v.shadowMap.enabled=!0,v.shadowMap.type=e.PCFSoftShadowMap;let I=cs&&v.extensions.has("KHR_parallel_shader_compile"),R=I?0:us,ce=!I&&fs?Vs(e):null;v.shadowMap.autoUpdate=!1;let se=v.domElement;Object.assign(se.style,{position:"absolute",inset:"0",width:"100%",height:"100%",display:"block"}),t.insertBefore(se,t.firstChild);let j=new e.Scene;j.background=new e.Color(65795);let L=new e.PerspectiveCamera(42,h/f,.1,9e3),ne=Ns({THREE:e,renderer:v,scene:j,cam:L,low:!g}),{bloom:te}=ne,J=JSON.parse(JSON.stringify(bn)),Me=!1,ze=()=>{let o=Ft==="colony"&&x.api&&x.api.rockets;return o?o.launch.exp:0},ke=()=>{let o=x.api.cranes;for(let n=0;n<o.length;n++)if(o[n].g.visible)return!0;return!1};function H(){let o=J.grade,n=J.lens,i=J.beats,u=Tc,y=ne.look,P=ne.grade;if(y&&(y.bloom=n.bloomStrength,y.threshold=n.bloomThreshold,y.vignette=n.vignette,y.grain=n.grain),!P)return;let re=pt(Je,u[0][0],u[0][1]),_e=pt(Je,u[1][0],u[1][1]),Be=pt(Je,u[2][0],u[2][1]),ot=o.warmth+Mi(i,"warmth",re,_e,Be),st=o.tint;if(P.expK=2**(o.exposure+Mi(i,"exposure",re,_e,Be)-.55*ze()),ot===0&&st===0)P.wr=P.wg=P.wb=1;else{let dt=2**(.25*ot),it=2**(-.2*st),mt=2**(-.25*ot),Ie=1/(.2126*dt+.7152*it+.0722*mt);P.wr=dt*Ie,P.wg=it*Ie,P.wb=mt*Ie}P.contrast=o.contrast,P.saturation=o.saturation,P.lift=o.lift,P.gamma=o.gamma,P.gain=o.gain}let Se=!0,G=1,ge=(()=>{let o=v.getContext(),n=o&&o.createQuery&&o.getExtension("EXT_disjoint_timer_query_webgl2"),i=new Float32Array(30),u=new Float32Array(30),y=[],P=[],re=0,_e=0,Be=null,ot=null,st=!n,dt=()=>{re=0,_e=0,ot=null},it=Ie=>{try{o.deleteQuery(Ie)}catch{}};function mt(){if(!st)try{for(;y.length&&o.getQueryParameter(y[0],o.QUERY_RESULT_AVAILABLE);){let Ie=y.shift();if(o.getParameter(n.GPU_DISJOINT_EXT)){it(Ie);for(let xt of y)it(xt);y.length=0,dt();break}let Ee=o.getQueryParameter(Ie,o.QUERY_RESULT)/1e6;P.push(Ie),Ee>=0&&Ee<1e3&&(i[_e]=Ee,_e=(_e+1)%30,re<30&&re++,ot=null)}}catch{st=!0,dt()}}return{poll:mt,begin(){if(!(st||Be||y.length>=4))try{let Ie=P.pop()||o.createQuery();o.beginQuery(n.TIME_ELAPSED_EXT,Ie),Be=Ie}catch{st=!0}},end(){if(Be){try{o.endQuery(n.TIME_ELAPSED_EXT),y.push(Be)}catch{st=!0}Be=null}},get p90(){return st||re<20?null:(ot==null&&(u.set(i),ot=u.subarray(0,re).sort()[Math.floor(re*.9)]),ot)},reset(){dt()},dispose(){for(let Ie of[...y,...P,Be])Ie&&it(Ie);y.length=P.length=0,Be=null,st=!0}}})(),Z=gi({high:g,top:p?V.length-1:null,start:_r&&g?3:null,hold:()=>Je>$t&&Je<.52,holdUp:()=>Vo,capOK:()=>!_r,gpu:()=>ge.p90,apply:(o,n,i)=>{Se=o.trails,Ua=o.every,G=o.keep;let u=x.api&&x.api.rockets;u&&u.setKeep&&u.setKeep(G),Pe=null;let y=Math.min(devicePixelRatio||1,B,p?V[n]:o.pr),P=Math.min(g?o.post:Math.min(o.post,1),Hr??3),re=g?o.shadow:Math.min(o.shadow,2048);if((v.getPixelRatio()!==y||ne.getQuality()!==P||D.shadow.mapSize.x!==re)&&!i&&!Ke()){Pe={q:o,lv:n},Ze=performance.now(),Ge=0;return}he(o,n,y,P,re)}});function he(o,n,i,u,y){v.getPixelRatio()!==i&&(v.setPixelRatio(i),ne.setSize(h,f),ne.resetMotion()),ne.setQuality(u),ne.setDofHalf(g&&n<5),ge.reset();let P=D.shadow;P.mapSize.x!==y&&(P.mapSize.set(y,y/2),P.map&&(P.map.dispose(),P.map=null),Bo=!0)}let Pe=null,Ze=0,Ge=0,Ve=-1,we=0,Ke=()=>performance.now()-we>300||Je>$t&&Je<.52;function Fe(o){Ge=o>.04?Ge+o*1e3:0;let n=performance.now();if(Ke()||Ge>=1e3||n-Ze>3e3){let i=Pe;Pe=null,he(i.q,i.lv,Math.min(devicePixelRatio||1,B,p?V[i.lv]:i.q.pr),Math.min(g?i.q.post:Math.min(i.q.post,1),Hr??3),g?i.q.shadow:Math.min(i.q.shadow,2048))}}(te.separableBlurMaterials||[]).forEach(o=>{let n=o.uniforms.gaussianCoefficients?.value;if(!n)return;let i=n.length,u=i/2.6;for(let y=0;y<i;y++)n[y]=.39894*Math.exp(-.5*y*y/(u*u))/u});let We=ii({THREE:e}),{toSun:me,EARTH:X,MARS:b,C0:O,L0:A}=We,W=Ws({THREE:e,scene:j,renderer:v,toSun:me,EARTH:X,MOON:We.moonAt(-1,new e.Vector3),MARS:b,files:z.tex,nz:ce});W.moon.material.uniforms.uRelief.value=.35,W.mars.material.uniforms.uRelief.value=.4;let Y=null,ae=Us({THREE:e,scene:j,starsUrl:z.stars,milkyUrl:z.milky,milkyWayIntensity:.14}).then(o=>{Y=o}).catch(()=>{}),D=new e.DirectionalLight(16773596,2.4);D.position.copy(me).multiplyScalar(100);let T=new e.AmbientLight(2240580,.35),w=new e.HemisphereLight(16763030,5909012,1.4);w.intensity=0,j.add(D,D.target,T,w);let x=di({THREE:e,renderer:v,scene:j,cam:L,planets:W,sunLight:D,ambient:T,hemi:w,files:z.jezero,HIGH:g,nz:ce,lateRockets:o=>jo("colony",()=>xa(o.group)),lodPath:()=>{let o=[];for(let n=0;n<=48;n++){let i=new e.Vector3,u=.6+(Fo-.6)*n/48;d.getPoint(q(u),i),Ut(u,i,!0),o.push(i.sub(N))}return o}}),K=x.group,N=new e.Vector3(go.x,go.y,go.z),E=o=>{let n=document.createElement("canvas");n.width=n.height=256;let i=n.getContext("2d"),u=i.createRadialGradient(128,128,0,128,128,128);return o.forEach(([y,P])=>u.addColorStop(y,P)),i.fillStyle=u,i.fillRect(0,0,256,256),new e.CanvasTexture(n)},$=new e.Sprite(new e.SpriteMaterial({map:E([[0,"rgba(255,255,255,1)"],[.12,"rgba(255,236,200,0.9)"],[.35,"rgba(255,170,80,0.25)"],[1,"rgba(0,0,0,0)"]]),color:16777215,blending:e.AdditiveBlending,depthWrite:!1,transparent:!0,fog:!1}));j.add($);let xe=new e.PointLight(0,0);xe.visible=!1,j.add(xe);let De=()=>ne.resetMotion(),le=new e.Vector3(0,4e4,0),Le=ai({THREE:e,scene:j,renderer:v,sunLight:D,hemi:w,ORIGIN:le,earthU:W.earth.material.uniforms,ortho:z.ortho,nz:ce}),ve=si({THREE:e,parent:Le.group,high:g}),at=.012,ct=10/6371e3,$e=e.MathUtils.degToRad(Fa.lat),wt=(Fa.lon+180)/360,zt=new e.Vector3(-Math.cos(2*Math.PI*wt)*Math.cos($e),Math.sin($e),Math.sin(2*Math.PI*wt)*Math.cos($e)),Ct=Math.atan2(zt.z,zt.x)-Math.atan2(O.z,O.x),Vt=zt.clone().applyAxisAngle(new e.Vector3(0,1,0),Ct).multiplyScalar(10),Tt=Vt.clone().normalize(),Lt=We.spaceCam,ie=js({THREE:e,SITE_ROT:Mr,AUS:Vt,U_PER_M:ct,C0:O,L0:A,spaceCam:Lt}),de={pos:new e.Vector3,look:new e.Vector3,up:new e.Vector3},He=ie.LAMH,et=ie.LAM1,ut={},tt={pos:new e.Vector3,look:new e.Vector3,up:new e.Vector3},l=(o,n)=>{let i=Math.log(o),u=ie.k.yA,y=ie.k.yH;for(let P=0;P<50;P++){let re=(u+y)/2;ie.at(re,tt),tt.lam<i?u=re:y=re}return ie.at((u+y)/2,n)},C=[15,0,-135],M=(o,n,i)=>[C[0]+o*Math.sin(n*Math.PI/180),i,C[2]+o*Math.cos(n*Math.PI/180)],S=[[uo,[2200,2600,900],[-3200,0,-200],50],[.52,[1400,1500,700],[-1400,0,-300],48],[.57,[750,700,550],[-250,0,-250],46],[.62,M(600,28,260),[15,30,-135],42],[.72,M(500,32,190),[15,34,-135],40],[.8,M(420,24,130),[10,38,-130],40],[.88,M(350,15,80),[-5,44,-125],42],[1,M(450,13,85),[-15,52,-118],45],[1.12,M(600,14,115),[-20,60,-115],50]].map(([o,n,i,u])=>({p:o,pos:new e.Vector3(...n).add(N),look:new e.Vector3(...i).add(N),fov:u})),d=new e.CatmullRomCurve3(S.map(o=>o.pos),!1,"centripetal"),k=new e.CatmullRomCurve3(S.map(o=>o.look),!1,"centripetal"),m=S.map(o=>o.p),q=fn(d,m,void 0,0),ee=fn(k,m,void 0,0),Q=Mo(m,S.map(o=>o.fov),void 0,0),_=(()=>{let o=Mo([.49,.62,.88,.9,1.12],[0,.1,.8,.83,1]);return n=>n<=.49?0:n>=1.12?1:Nt(o(n))})(),be=.83,nt=new e.Vector3,je=new e.Vector3,Ue=new e.Vector3(ao.build[0],0,ao.build[1]).add(N),Ce=new e.Vector3;function Te(o,n){let i=x.api&&x.api.rockets,u=i&&i.launch;if(u&&u.pos)return n.copy(u.pos);let y=Math.max(0,o-be),P=4800*y*y*(1+4*y),re=25e-5*P*P;return n.set(ao.build[0]-.952*re,26+P,ao.build[1]-.305*re).add(N)}let ue=o=>Math.asin(e.MathUtils.clamp(o.y/Math.max(1e-6,o.length()),-1,1)),Ae=o=>Math.atan2(Math.sin(o),Math.cos(o));function qe(o,n,i,u){let y=Math.min(Math.max(o,uo),Fo);d.getPoint(q(y),n),k.getPoint(ee(y),i);let P=gn(y,Q(y),L.aspect),re=pt(u,be+.002,be+.045);if(re>0){let _e=e.MathUtils.degToRad(P/2),Be=nt.copy(i).sub(n),ot=Be.length();Te(u,je).sub(n);let st=ue(Be),dt=ue(je),it=ue(Ce.copy(Ue).sub(n)),mt=.3+1.1*pt(No,0,bi*.6),Ie=gt(st,Math.min(Math.max(st,dt-.5*_e),it+mt*_e),re),Ee=Math.atan2(Be.x,Be.z),xt=Ee+Ae(Math.atan2(je.x,je.z)-Ee)*.55*re;i.set(Math.cos(Ie)*Math.sin(xt),Math.sin(Ie),Math.cos(Ie)*Math.cos(xt)).multiplyScalar(ot).add(n)}return P}let At=document.querySelector("[data-foot-canvas]")||document.querySelector("[data-foot]"),bt=[.86,Fo],Wt=[.98,Fo],wo=[.86,.95],So=[1,Fo],eo=.5,U=-.3,oe=At?(()=>{let o=Er(0,0),n=Er(ao.build[0],ao.build[1]),i=Math.atan2(n[1]-o[1],n[0]-o[0])-Math.atan2(ao.build[1],ao.build[0]),u=Math.cos(i),y=Math.sin(i),P=-ys(o[0],o[1]),re=(dt,it,mt,Ie)=>{let Ee=dt-o[0],xt=mt-o[1];return Ie.set(Ee*u+xt*y,it+P,-Ee*y+xt*u).add(N)},_e=$r(16,9),Be={toCol:re,eye:re(..._e.eye,new e.Vector3),look:new e.Vector3,q:new e.Quaternion,c:0,e:1,ok:!1},ot=Math.sin(_e.sunAz),st=-Math.cos(_e.sunAz);return Be.sunAz=Math.atan2(-ot*y+st*u,ot*u+st*y),Be.rE=Math.hypot(Be.eye.x-N.x,Be.eye.z-N.z),Be.aE=Math.atan2(Be.eye.z-N.z,Be.eye.x-N.x),Be})():null,ye=(o,n,i=!1)=>oe&&(i||oe.ok)?pa(o,n[0],n[1]):0,Ye=new e.Matrix4,Oe=new e.Vector3(0,1,0);function ft(){if(!oe)return;let o=At.clientWidth,n=At.clientHeight;if(oe.ok=o>0&&n>0,!oe.ok)return;let i=$r(o,n),u=Math.tan(i.vfov*Math.PI/360);oe.toCol(...i.look,oe.look),Ye.lookAt(oe.eye,oe.look,Oe),oe.q.setFromRotationMatrix(Ye),oe.e=2*u*f/n,oe.c=u+oe.e/2}function Ut(o,n,i=!1){let u=ye(o,bt,i);if(u<=0)return n;let y=n.x-N.x,P=n.z-N.z,re=Math.atan2(P,y),_e=gt(Math.hypot(y,P),oe.rE,u),Be=re+Ae(oe.aE-re)*u;return n.set(N.x+_e*Math.cos(Be),gt(n.y,oe.eye.y,ye(o,Wt,i)),N.z+_e*Math.sin(Be))}let Jt=new e.Quaternion,kt=new e.Vector3;function Dt(o,n){let i=ye(o,wo),u=ye(o,So);Ut(o,Mt),L.position.copy(Mt);let y=2*Math.tan(n*Math.PI/360),P=gt(gt(-xn(o,L.aspect)*y,0,i),oe.c,u),re=y**(1-u)*oe.e**u;Te(ho,kt).sub(Mt);let _e=ue(kt)-Math.atan(P-re/2+eo*re),Be=Math.atan2(kt.x,kt.z);kt.set(Math.cos(_e)*Math.sin(Be),Math.sin(_e),Math.cos(_e)*Math.cos(Be)).add(Mt),Ye.lookAt(Mt,kt,Oe),Jt.setFromRotationMatrix(Ye),L.quaternion.slerp(Jt,i).slerp(oe.q,u),Re(P,re),va(e.MathUtils.clamp((Mt.y-go.y)*.08,.1,30),9e3)}function jt(o){let n=ye(o,bt);if(n<=0)return;let i=x.sun,u=gt(Math.asin(e.MathUtils.clamp(i.y,-1,1)),U,ye(o,So)),y=Math.atan2(i.z,i.x),P=y+Ae(oe.sunAz-y)*n;i.set(Math.cos(u)*Math.cos(P),Math.sin(u),Math.cos(u)*Math.sin(P))}function Re(o,n){let i=Math.abs(o)+n/2,u=2*i/n,y=h*u,P=f*u;L.fov=2*Math.atan(i)*180/Math.PI,L.setViewOffset(y,P,(y-h)/2,(i-o-n/2)*f/n,h,f),Go=!0}let Xe=new e.Vector3(-.78,.42,.46).normalize(),It=new e.Vector3,fe=new e.Quaternion,pe=new e.Mesh(new e.PlaneGeometry(30,30),new e.ShaderMaterial({uniforms:{uR:{value:6},uL2:{value:new e.Vector2(Xe.x,Xe.y).normalize()},uI:{value:1.5}},vertexShader:"varying vec2 vQ; void main(){ vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform float uR, uI; uniform vec2 uL2; varying vec2 vQ;
    void main(){ float q = length(vQ), d = max(q / uR - 1., 0.); vec2 dir = vQ / max(q, 1e-4);
      float side = smoothstep(-0.6, 1., dot(dir, uL2));
      // a thin dusty atmosphere hugging the limb (Mars' dust haze tops out ~1% of its radius up), much stronger on the lit side:
      // a narrow warm rim, not a soft disc. The inner term sits over the geometric edge so the limb never reads as a cut-out
      float g = exp(-d * 120.) * 0.75 + exp(-d * 34.) * 0.16 + exp(-d * 9.) * 0.012;
      float edge = 1. - smoothstep(11., 15., max(abs(vQ.x), abs(vQ.y))); // fade before the plane's edge: its square never shows on black
      gl_FragColor = vec4(vec3(1.0, 0.56, 0.28) * g * side * side * uI * edge, 0.); }`,transparent:!0,depthWrite:!1,blending:e.CustomBlending,blendSrc:e.OneFactor,blendDst:e.OneFactor}));{let o=W.marsAtmo.material.uniforms;o.uBetaR.value.multiplyScalar(.25),o.uSunCol.value.set(1,.86,.66),o.uK.value=15}pe.position.copy(b),pe.renderOrder=3,pe.frustumCulled=!1,j.add(pe);function Qe(o,n){We.marsQ(o,W.mars.quaternion),It.copy(Xe).applyQuaternion(L.quaternion),W.marsAtmo.material.uniforms.uSun.value.copy(It),fe.copy(W.mars.quaternion).invert(),W.mars.material.uniforms.uSun.value.copy(It).applyQuaternion(fe);let i=L.position.distanceTo(yt);pe.quaternion.copy(L.quaternion),pe.material.uniforms.uR.value=6/Math.sqrt(Math.max(.05,1-36/(i*i)))}let rt={uPx:{value:1},uI:{value:0}},Ne=new e.Points(new e.BufferGeometry().setAttribute("position",new e.BufferAttribute(new Float32Array(3),3)),new e.ShaderMaterial({uniforms:rt,vertexShader:"uniform float uPx; void main(){ gl_PointSize = uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform float uI; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r2 = dot(q, q); if (r2 > 1.) discard;
      gl_FragColor = vec4(vec3(1.0, 0.52, 0.3) * (exp(-r2 * 10.) + exp(-r2 * 3.) * 0.1) * uI, 1.); }`,transparent:!0,depthWrite:!1,blending:e.AdditiveBlending}));Ne.frustumCulled=!1,Ne.renderOrder=1,j.add(Ne);let yt=b.clone(),vt=[W.mars,W.marsAtmo,pe];function qt(o,n){let i=n?We.marsFar(o):1;yt.copy(b).sub(L.position).multiplyScalar(i).add(L.position),W.mars.position.copy(yt),W.marsAtmo.position.copy(yt),W.marsAtmo.material.uniforms.uCenter.value.copy(yt),pe.position.copy(yt),Ne.position.copy(yt);let u=6/yt.distanceTo(L.position)*f/2/Math.tan(L.fov*Math.PI/360),y=n?1-pt(u,1.2,4):0;for(let P of vt)P.visible=n&&u>.9;return Ne.visible=y>.001,rt.uI.value=5*y,rt.uPx.value=9*v.getPixelRatio(),u}let to=[W.earth,W.clouds,W.moon,W.mars,W.earthAtmo,W.marsAtmo,pe,Ne],_t=[W.earth,W.clouds,W.moon,W.earthAtmo],ht=null,Pt=o=>o.getBoundingClientRect();function fo(){h=Math.max(1,t.clientWidth),f=Math.max(1,t.clientHeight);let o=Pt(r),n=f,i={};for(let Ie in s){if(!s[Ie])continue;let Ee=Pt(s[Ie]),xt=s[Ie].firstElementChild,Bt=xt?Pt(xt):Ee;i[Ie]={top:Ee.top-o.top,h:Ee.height,tc:(Bt.top+Bt.bottom)/2-o.top}}let u=(Ie,Ee=0)=>i[Ie].tc-n/2+Ee*n,y=(Ie,Ee)=>i[Ie].top+Ee*i[Ie].h-n/2,P=Math.max(1,o.height-n),re=h<768&&f>h?-.12:0,_e=1.9,Be=(u("title",0)-u("earth",re))/n,ot=Math.min(1,Be/_e),st=ot**.6,dt=Math.max(0,Math.min(Math.sqrt(ot),(Be-.5*st-.15*ot)/.7)),it=[[u("earth",re-.6),-1],[u("earth",re),-.9],[u("earth",re+.7*dt),-.64],[u("title",-.5*st),-.15],[u("title",0),0],[u("reind",0),.26],[y("colony",0),.62],[y("colony",1),.9],[P,Fo]];for(let Ie=1;Ie<it.length;Ie++)it[Ie][0]<=it[Ie-1][0]+1&&(it[Ie][0]=it[Ie-1][0]+1);ht={vh:n,yEnd:P,S:ur(it),sc:i};{let Ie=it[0][0],Ee=P;for(let xt=0;xt<50;xt++){let Bt=(Ie+Ee)/2;ht.S(Bt)<yi?Ie=Bt:Ee=Bt}ht.ySol=(Ie+Ee)/2}We.layout({S:ht.S,yE:it[0][0],y1:P,vh:n});let mt=[i.austin.top-n,u("austin",0),u("austin",.5),it[0][0]];for(let Ie=mt.length-2;Ie>=0;Ie--)mt[Ie]>=mt[Ie+1]-1&&(mt[Ie]=mt[Ie+1]-Math.max(1,.25*n));ie.layout({yA:mt[0],yT:mt[1],yX:mt[2],yE:mt[3],S:ht.S}),ve.layout(l,h/f),Ai(),Ci(),Si(),ft()}function Si(){let o=r.nextElementSibling;for(;o&&(o.offsetHeight===0||getComputedStyle(o).display==="none");)o=o.nextElementSibling;let n=u=>{let y=u&&getComputedStyle(u).backgroundColor.match(/[\d.]+/g);return y&&(y.length<4||+y[3]>.5)?y:null},i=null;for(let u=o,y=0;u&&!i&&y<3;u=u.firstElementChild,y++)i=n(u);for(let u=r.parentElement;u&&!i;u=u.parentElement)i=n(u);i=i||[0,0,0],bo.el=o,bo.col[0]=i[0]/255,bo.col[1]=i[1]/255,bo.col[2]=i[2]/255}let Zt=null,An=()=>h<768?24:40;function Ai(){Zt=null;let o=s.title,n=o&&o.querySelector('[data-split="left"]'),i=o&&o.querySelector('[data-split="right"]');if(!n||!i)return;let u=n.parentElement;n.style.transform=i.style.transform="";let y=Pt(u),P=Pt(n),re=Pt(i),_e=Math.abs((P.top+P.bottom)/2-(re.top+re.bottom)/2)<P.height*.5,Be=h>=768,ot=(Be?Ic:Uc)*f;if(_e){let st=re.left-P.right,dt;if(Be){dt=Math.max(.05*f,Math.min(ot,st/2/(1+Sn)));let it=Math.max(0,st/2-dt*(1+Sn));n.style.transform=`translate3d(${it}px,0,0)`,i.style.transform=`translate3d(${-it}px,0,0)`}else dt=Math.max(.05*f,Math.min(ot,(st/2-An())/1.08));Zt={Ls:n,Rs:i,h2:u,x:(P.right+re.left)/2-y.left,y:(P.top+P.bottom+re.top+re.bottom)/4-y.top,r:dt}}else{let st=Math.min(ot,.4*h),dt=Be?st*(1+Sn):st*1.08+An(),it=re.top-P.bottom,mt=Be?dt-it/2:Math.max(0,dt-it/2);n.style.transform=`translate3d(0,${-mt}px,0)`,i.style.transform=`translate3d(0,${mt}px,0)`,Zt={Ls:n,Rs:i,h2:u,x:((P.left+P.right)/2+(re.left+re.right)/2)/2-y.left,y:(P.bottom+re.top)/2-y.top,r:st}}}let so=null;function Ci(){so=null;let o=s.reind&&s.reind.firstElementChild;if(!o)return;let n=document.createRange();n.selectNodeContents(o);let i=0;for(let re of n.getClientRects())re.width>1&&(i=Math.max(i,re.right));let u=Pt(t),y=h-(i-u.left),P=Math.min(.21*f,.4*h);if(h>=768&&y>2.2*P){let re=Math.min(P,(y/2-24)/1.08);so={x:i-u.left+y/2,y:f/2,r:re}}else{let re=Pt(o).height,_e=f<500?12:24,Be=f/2-re/2-24-.04*f,ot=Zt?Zt.r*(1+xi*ia[1]):0,st=Math.max(.05*f,Math.min(P,.16*f,Be/2.38),Math.min(ot,(h>=768?.2:.16)*f));so={x:h/2,y:Math.max(1.12*st,Math.min(.3*f,f/2-re/2-_e-1.19*st)),r:st}}}let Kt=0,Cr=0,Je=-1,Oo=0,Ft="site",Qo="",Wc=!1,la=!0,Na=!1,Di=!1,ca=0,Va=0,ua=0,Dr=null,Cn=0,zr=0,Bo=!0,Pr=!1,Ot=!1,No=0,fa=0,ha=0,ho=0,Ua=1,Vo=!1,da=null,zi=3,Pi=3,bo={k:0,col:[0,0,0],el:null},Lr=new e.Vector3,kr=new e.Vector3,Dn=new e.Vector3,Ia={x:0,y:0},mo={x:0,y:0},Li=.05,Fr=new URLSearchParams(location.search).get("touch"),Ga=matchMedia("(pointer: coarse)"),Or={on:Fr?Fr==="1":Ga.matches},Uo=0,zn=()=>{Fr||(Or.on=Ga.matches,Uo=0)};Ga.addEventListener?.("change",zn);let Pn=o=>{Ia.x=o.clientX/innerWidth-.5,Ia.y=o.clientY/innerHeight-.5};addEventListener("mousemove",Pn,{passive:!0});let Mt=new e.Vector3,ro=new e.Vector3,io=new e.Vector3,ki=new e.Vector3,Ta=new e.Vector3,ma=new e.Vector3(0,1,0),Io=new e.Vector3,Fi=new e.Color(16773596),va=(o,n)=>{(L.near!==o||L.far!==n)&&(L.near=o,L.far=n,L.updateProjectionMatrix())},Wa={g:0,t:0},Zo={lam:0,t:0,sinE:1,proj:1,pr:1},Br={t:0,intro:1,camPos:Mt,spin:0,hole:Tt},Ao={dt:0,t:0,focus:0,aperture:0,maxblur:0,ca:0},Oi=new e.Vector3,ja={k:0,mb:0};function Nr(o){let n=D.shadow.camera;D.shadow.normalBias=o?.1:.35,o?(n.left=-160,n.right=160,n.top=80,n.bottom=-80,n.near=50,n.far=900,T.intensity=.03):(n.left=-390,n.right=390,n.near=60,n.far=1300,D.color.copy(Fi)),n.updateProjectionMatrix()}let Go=!1,pa=(o,n,i)=>Rt(Nt((o-n)/(i-n)));function Bi(o,n){let i=o&&Zt?pa(Je,-.15,-.02)*(1-pa(Je,.04,.12)):0,u=o&&so?pa(Je,ia[0],ia[1])*(1-pa(Je,ia[2],ia[3])):0,y=()=>{n?(L.setViewOffset(h,f,0,n*f,h,f),Go=!0):Go&&(Go=!1,L.clearViewOffset())};if(i<=0&&u<=0)return y();let P=Math.tan(L.fov*Math.PI/360);L.updateMatrixWorld(),Io.copy(b).applyMatrix4(L.matrixWorldInverse);let re=Io.length();if(Io.z>-6.2||re<6.2)return y();let _e=Io.x/-Io.z/(P*L.aspect),Be=Io.y/-Io.z/P,ot=h/2+_e*h/2,st=f/2-Be*f/2,dt=Math.tan(Math.asin(6.05/re))/P*f/2,it=ot,mt=st-n*f,Ie=1+xi*Je;if(i>0&&u>0){let Ee=Math.min(1,i+u),xt=u/(i+u),Bt=Pt(Zt.h2),no=Pt(t);dt=gt(dt,gt(Zt.r,so.r,xt)*Ie,Ee),it=gt(it,gt(Bt.left-no.left+Zt.x,so.x,xt),Ee),mt=gt(mt,gt(f/2,so.y,xt),Ee)}else{if(h<992&&u>0&&Je>ia[2]){let Ee=so.r*Ie,xt=dt-Ee;dt=.5*(dt+Ee+Math.sqrt(xt*xt+.01*Ee*Ee*u))}if(i>0){let Ee=Pt(Zt.h2),xt=Pt(t);dt=gt(dt,Zt.r*Ie,i),it=gt(it,Ee.left-xt.left+Zt.x,i),mt=gt(mt,f/2,i)}u>0&&(dt=gt(dt,so.r*Ie,u),it=gt(it,so.x,u),mt=gt(mt,so.y,u))}{let Ee=Math.max(6.6/re,6.05/Math.sin(Math.atan(dt*2*P/f))/re);Mt.sub(b).multiplyScalar(Ee).add(b),L.position.sub(b).multiplyScalar(Ee).add(b),L.updateMatrixWorld()}L.setViewOffset(h,f,-(it-ot),-(mt-st),h,f),Go=!0}let yo={inCol:!1,cam:L,t:0,dt:0,alt:0,fog:j.fog,e:0};function Ni(o,n,i){let u=Nt((Je-$t)/(Oa-$t));yo.inCol=o,yo.sunDir=x.sun,yo.night=x.night,yo.t=n,yo.dt=i,yo.e=u,yo.fog=j.fog,yo.alt=o?L.position.y-go.y:L.position.distanceTo(b),W.entry(u,yo)}let Vr=[0,0],ga={entry:-1,gR:-1,plume:null};function Vi(o){let n=o&&x.api&&x.api.rockets,i=n&&n.launch,u=o?ho:-1;ga.entry=Je>$t&&Je<Oa?(Je-$t)/(Oa-$t):-1,ga.gR=u,ga.plume=null,i&&i.base&&u>=.78&&(Ta.copy(i.base).project(L),Ta.z<1&&(Vr[0]=Ta.x*.5+.5,Vr[1]=Ta.y*.5+.5,ga.plume=Vr)),ne.lensFrame(ga);let y=i&&i.fx,P=ne.fx;y&&P&&(y.flash>P.flash&&(P.flash=y.flash),y.heat>P.heat&&(P.heat=y.heat),y.bloom>P.bloom&&(P.bloom=y.bloom))}let Ln="",kn="",Fn=a&&a.root&&+a.root.dataset.solFrom||1,Ui=a&&a.root&&+a.root.dataset.solTo||206;function Ii(){if(!a||!a.root)return;let o=pt(Je,.4,.43)*(1-pt(Je,.57,.61)),n=pt(Kt,ht.yEnd,ht.yEnd+.25*ht.vh),i=pt(Je,yi,.06)*(1-o)*(1-n),u=i.toFixed(3);u!==kn&&(kn=u,a.root.style.opacity=u,a.root.style.visibility=i>.005?"":"hidden");let y=Nt((Kt-ht.ySol)/Math.max(1,ht.yEnd-1-ht.ySol)),P=String(Fn+Math.floor((Ui-Fn)*y+1e-6)).padStart(4,"0");P!==Ln&&a.value&&(Ln=P,a.value.textContent=P)}let On=-1,Bn="",Ur={p:0,beat:""},Gi=new CustomEvent("tf:film",{detail:Ur}),Nn=()=>Je<-.55?Oo<1?"austin":"earth":Je<.12?"mars-title":Je<.42?"reindustrialize":Je<.88?"colony":"launch";function Ti(o){ht||fo();let n=ua,i=-Pt(r).top;if(la||Math.abs(i-Kt)>2*ht.vh)Kt=i,Cr=0,Uo=0,la=!1,De();else{let lt=Kt;if(Or.on){let St=2/Li,Xt=St*o,Yt=1/(1+Xt+.48*Xt*Xt+.235*Xt*Xt*Xt),lo=Kt-i,po=(Uo+St*lo)*o;Uo=(Uo-St*po)*Yt,Kt=i+(lo+po)*Yt,Math.abs(Kt-i)<.5&&Math.abs(Uo)<20&&(Kt=i,Uo=0)}else window.lenis?Kt=i:Kt+=(i-Kt)*(1-Math.exp(-o/.05));Cr=o>0?(Kt-lt)/o:0}mo.x+=(Ia.x-mo.x)*o*2,mo.y+=(Ia.y-mo.y)*o*2,ie.at(Kt,de),Oo=de.s,Je=Math.min(Fo,Math.max(-1,ht.S(Kt))),Oo<1&&(Je=-1);let u=Oo<1,y=de.lam;Ft=u?de.world:Je>=uo?"colony":"space";{let lt=Kt>=ht.yEnd-2,St=lt?wi:No>0?-2.5*wi:0;fa+=(St-fa)*(1-Math.exp(-o/Gc)),No=Math.min(bi,Math.max(0,No+fa*o)),No<=0&&fa<0&&(fa=0),ha=_(Je),ho=ha+No*pt(ha,.95,1)}bo.k=pt(Kt-ht.yEnd,-.3*ht.vh,0),Oo>.6&&W.loadDeferred("moon"),Je>-.9&&W.loadDeferred("mars"),Je>Un&&jn(),Ft==="colony"?x.ensure():Je>Un&&qn();let P=Ft==="colony",re=Ft==="site",_e=u?0:pt(Je,-1,-.92),Be=46,ot=30;if(ma.set(0,1,0),re){let lt=de.dist,St=1-de.upk;io.copy(de.pos),io.x+=mo.x*3*St,io.z+=mo.y*2*St,Mt.copy(io).add(le),ro.copy(de.look).add(le),ma.copy(de.up),Be=de.fov,ot=lt,Cn=lt,va(Math.max(.3,lt*.004),lt*8+3e3),Wa.g=de.g,Wa.hour=de.hour,Wa.t=n,Dr=Le.update(Wa);{let Yt=v.getPixelRatio();Zo.lam=y,Zo.t=n,Zo.sinE=Dr.sinE,Zo.pr=Yt,Zo.proj=f*Yt/(2*Math.tan(e.MathUtils.degToRad(Be)/2)),ve.update(Zo)}Le.follow(io,lt),j.fog.near=1e8,j.fog.far=1e9,w.intensity*=1-pt(y,Math.log(3e3),Math.log(6e4));let Xt=Dr.night;ne.trails.enabled=g&&Se&&Xt>.02,ne.trails.amount=.65*Xt}else if(Ft==="globe")Mt.copy(de.pos),ro.copy(de.look),Be=de.fov,ot=de.dist*ct,va(Math.min(.1,Math.max(5e-4,ot*.04)),9e3);else if(P){Be=qe(Je,Mt,ro,ho),Mt.x+=mo.x*8*_e,Mt.y-=mo.y*5*_e,ot=Mt.distanceTo(ro);let lt=x.api&&x.api.rockets&&x.api.rockets.launch;if(lt&&lt.burn>.004){ot=gt(ot,Mt.distanceTo(lt.pos),pt(ho,be,be+.03));let St=lt.shake*Mt.distanceTo(ro)*.0022;if(St>1e-4){Lr.copy(ro).sub(Mt).normalize(),kr.crossVectors(Lr,ma).normalize(),Dn.crossVectors(kr,Lr);let Xt=Math.sin(n*31)*.6+Math.sin(n*57+1.7)*.4,Yt=Math.sin(n*37+.6)*.6+Math.sin(n*71+2.9)*.4;ro.addScaledVector(kr,Xt*St).addScaledVector(Dn,Yt*St)}}va(e.MathUtils.clamp((Mt.y-go.y)*.08,.1,30),9e3)}else Be=Lt(Je,Mt,ro,ma),Be=gn(Je,Be,L.aspect),ot=gt(Mt.distanceTo(Vt),Mt.distanceTo(ro),pt(Je,-1,-.92)),va(.1,12e3);re||(ne.trails.enabled=!1);{let lt=u?pt(y,Math.log(450),Math.log(3600))*(1-pt(y,14,15.9)):0;ne.motion.shutter=.6+2.4*lt,ne.motion.maxLen=.035+.11*lt}if(ne.auto.enabled=!u,u?(v.toneMappingExposure=qs(vr(de.hour,ut).sinE,y),ne.snapExposure()):(v.toneMappingExposure=1.05,ne.auto.min=.55),Ft!==Qo){Le.group.visible=re,K.visible=P;let lt=!re&&!P;to.forEach(St=>St.visible=lt),xe.visible=lt,Nr(re),ne.motion.cutDist=Ft==="site"||Ft==="globe"?1e12:400,ne.ao.enabled=re&&g,(Qo==="site"&&Ft==="globe"||Qo==="")&&ne.resetMotion(),Qo=Ft,Bo=!0,v.compile(Gr,L,j)}if(Ft==="space"){let lt=Je>-.12;for(let St of _t)St.visible=!lt}let st=P?x.sun:me,dt=P&&x.api.build(ha,n,ho);if(P&&jt(Je),P){let lt=x.api.rockets;lt&&lt.setKeep&&lt.keep!==G&&(lt.keep=G,lt.setKeep(G))}if(Ft!=="site"&&Ft!=="globe"&&Ni(P,n,o),!P&&!re&&(j.fog.near=1e8,j.fog.far=1e9,D.intensity=2.4,T.intensity=.35,w.intensity=0),zr++,re)(Bo||D.intensity>.01&&(Cn<2500||zr%10===0))&&(v.shadowMap.needsUpdate=!0,Bo=!1);else if(P){let lt=Vo?Math.max(Ua,Pi):Ua,St=!dt&&ke(),Xt=St?Math.max(lt,zi):lt;(Bo||(dt||St)&&zr%Xt===0||!Vo&&dt)&&(v.shadowMap.needsUpdate=!0,Bo=!1)}else D.target.position.set(0,0,0),D.position.copy(st).multiplyScalar(100);let it=Mt.distanceTo(ro);u||(io.set(Math.sin(n*.21)*.6+Math.sin(n*.53+1.3)*.25,Math.sin(n*.17+2.1)*.5+Math.sin(n*.41)*.2,Math.sin(n*.13+4)*.4).multiplyScalar(it*.002*_e),Ft==="space"&&(io.x+=mo.x*2.2*_e,io.y-=mo.y*1.4*_e,We.drift(Je,Mt,io)),Mt.add(io)),L.up.copy(ma),Math.abs(L.fov-Be)>5e-4&&(L.fov=Be,L.updateProjectionMatrix()),L.position.copy(Mt),L.lookAt(ro),P&&ye(Je,bt)>0?(Dt(Je,Be),ot=gt(ot,Mt.distanceTo(Te(ho,ki)),ye(Je,bt))):Bi(Ft==="space",Ft==="globe"||Ft==="site"?0:xn(Je,L.aspect)),!re&&!P&&qt(Je,Ft==="space"),Br.t=n,Br.spin=Ct-n*at+(u?0:(Je+1)*.5),W.update(Br),(Ft==="space"||Ft==="globe")&&Je<-.12&&W.moon.position.copy(We.moonAt(Je,Oi)),Ft==="space"&&Qe(n,Je),W.mars.material.uniforms.uDomes.value=1-pt(Mt.distanceTo(b),14,30),Y&&(Y.update(Mt),Y.group.visible=!P&&!re);let mt=Ft==="globe"?Nt((y-He)/(et-He)):1;$.visible=!re,$.position.copy(Mt).addScaledVector(st,1600);let Ie=Math.max(0,io.copy(ro).sub(Mt).normalize().dot(st)),Ee=pt(mt,.55,1)*(.25+Ie*.9)*(P?.22*(1-pt(x.sun.y,.02,-.04)):0);$.scale.setScalar(260*Ee+40),$.material.opacity=Math.min(1,Ee*1.3),te.strength=.6+Ee*.3;{let lt=1-pt(ot,2,4),St=u?0:pt(Je,-1,-.92),Xt=P?1:pt(Je,$t,uo),Yt=P?pt(ho,be-.01,be+.03):0,lo=gt(gt(4e-4,.003+.017*lt,St),gt(.006,.0022,Yt),Xt),po=gt(gt(8e-4,.0018+.0032*lt,St),gt(.0042,.0024,Yt),Xt);Ao.dt=o,Ao.t=n,Ao.focus=ot,Ao.aperture=lo/ot,Ao.maxblur=g?po:0,Ao.ca=.012,ja.k=lo,ja.mb=po}if(Vi(P),re&&s.austin&&s.austin.firstElementChild){let lt=Pt(s.austin.firstElementChild),St=Pt(t),Xt=lt.bottom>St.top&&lt.top<St.bottom;ne.scrim(((lt.left+lt.right)/2-St.left)/h,1-((lt.top+lt.bottom)/2-St.top)/f,.66*lt.width/h+.05,.8*lt.height/f+.07,Xt?.45*(1-de.upk):0)}else ne.scrim(.5,.5,1,1,0);H();let xt=P?ye(Je,bt):0;ne.edge(bo.k,da||bo.col,gt(Math.max(.3,160/f),Math.max(.15,120/f),xt),P?(da?.42:.3)*bo.k*pt(ho,be,be+.05)*(1-xt):0),ne.update(Ao),Ii(),ne.render();let Bt=Nt(Kt/ht.yEnd),no=Math.round(Bt*1e4),Eo=Nn();(no!==On||Eo!==Bn)&&(On=no,Bn=Eo,Ur.p=Bt,Ur.beat=Eo,window.dispatchEvent(Gi))}let To=window.requestIdleCallback?(o,n=700)=>requestIdleCallback(o,{timeout:n}):o=>setTimeout(o,120),Ro=300,Vn=!1,qa=400,Un=.3,Wi=5e3,vo=-1e9,Jo=!1,Xa=null,Ka=0,In=!1,Gn=()=>{vo=performance.now()},Tn=["wheel","touchstart","touchmove","keydown","scroll","pointerdown"];for(let o of Tn)addEventListener(o,Gn,{passive:!0,capture:!0});let ji=document.readyState==="complete"?Promise.resolve():new Promise(o=>addEventListener("load",()=>o(),{once:!0})),Wn=o=>Pr?!1:In?!0:wa()?(Ka||(Ka=o),In=o-Ka>Wi):(Ka=0,!1),Ya=(o=!1)=>new Promise(n=>{let i=0,u=0,y=!1,P=Be=>{y||(y=!0,clearTimeout(i),u&&window.cancelIdleCallback&&cancelIdleCallback(u),Xa=null,n(Be))};Xa=()=>P(!1);let re=()=>{if(u=0,y)return;let Be=performance.now();if(Jo||Ot||Wn(Be))return P(!1);Be-vo<qa?_e():P(!0)},_e=()=>{let Be=performance.now();if(Jo||Ot||Wn(Be))return P(!1);let ot=Be-vo;if(ot<qa){i=setTimeout(_e,Math.min(qa-ot+8,250));return}if(o){_o().then(re);return}window.requestIdleCallback?u=requestIdleCallback(re,{timeout:200}):i=setTimeout(re,60)};_e()}),jn=()=>{Jo||(Jo=!0,Xa&&Xa())};function qn(){if(Vn||x.done)return;Vn=!0;let o=i=>{if(!Ot){if(i&&!i.didTimeout&&i.timeRemaining&&i.timeRemaining()<8)return To(o,Ro);x.step()?To(Hn,Ro):To(o,Ro)}};if(Wo)return To(o,Ro);(async()=>{await ji;for(let i=1;!Ot&&!x.done;i++){if(await Ya(),Ot)return;let u=performance.now(),y=v.info.programs.length,P=Ht?`start ${u.toFixed(0)} ms  canvas ${wa()?"on":"off"} screen  scrolled-500ms ${u-vo<500?"yes":"no"}`:"";Ht&&Za.push({label:"build",t:u,since:u-vo,idle:!Jo});let re=x.step();if(Z.warm(),Ht){let _e=v.info.programs.slice(y).map(Be=>`${Be.name||Qa(Be).type}`).join(", ");console.log(`[film warm] colony build chunk ${i} ${P}: ${(performance.now()-u).toFixed(0)} ms, +${v.info.programs.length-y} programs${_e?" ("+_e+")":""}`)}if(re)break;Jo&&await _o()}Ot||Hn()})()}function qi(){Ot||(W.loadDeferred("mars"),x.loadMaps(),qn(),g&&(Xn=Le.addShrouds({next:()=>new Promise(o=>To(o,Ro)),alive:()=>!Ot}).catch(o=>(console.warn("TerraFirma film: no shroud.",o),null))))}let Xn=null,Xi=new e.WebGLRenderTarget(4,4,{type:e.HalfFloatType}),Ir=o=>new Promise(n=>setTimeout(n,o)),Wo=I,Gr=new e.Object3D,xa=o=>{let n=o.parent,i=n?n.children.indexOf(o):-1;i>=0&&n.children.splice(i,1);try{return v.compileAsync(o,L,j)}finally{i>=0&&n.children.splice(i,0,o)}},Ki=8,Kn=0,_o=()=>new Promise(o=>{if(typeof MessageChannel!="function"||!document.hidden&&performance.now()-Kn>50)return Kn=performance.now(),setTimeout(o,0);let n=new MessageChannel;n.port1.onmessage=()=>{n.port1.close(),o()},n.port2.postMessage(0)}),Tr=o=>{let n=[];for(let i of o)i.traverse(u=>{u.material&&n.push(u)});return n},Yn={value:4096},Qn=o=>o.replace(/for\s*\(\s*int\s+(\w+)\s*=\s*(-?\d+)\s*;\s*\1\s*(<=|<)\s*(\d+)\s*;/g,(n,i,u,y,P)=>+P-+u+(y==="<="?1:0)>=3?`for (int ${i} = ${u}; ${i} ${y} min(${P}, uLoopCap);`:n),Zn=new WeakSet,Yi=!I&&!hs;function Qi(o){if(!(!(R||Yi&&o&&o.userData.ffRoll)||!o||Zn.has(o)||o.isRawShaderMaterial||!(o.isShaderMaterial||o.isMeshStandardMaterial)))if(Zn.add(o),o.onBeforeCompile===e.Material.prototype.onBeforeCompile){if(!o.isShaderMaterial)return;let n=Qn(o.fragmentShader);n!==o.fragmentShader&&(o.fragmentShader=`uniform int uLoopCap;
`+n,o.uniforms.uLoopCap=Yn)}else{let n=o.onBeforeCompile,i=o.customProgramCacheKey();o.onBeforeCompile=(u,y)=>{n.call(o,u,y);let P=Qn(u.fragmentShader);P!==u.fragmentShader&&(u.fragmentShader=`uniform int uLoopCap;
`+P,u.uniforms.uLoopCap=Yn)},o.customProgramCacheKey=()=>i+"|cap"}}let Wr=o=>{if(o.name)return o.name;for(let n=o.parent,i=0;n&&i<8;n=n.parent,i++)if(n.name)return n.name+">"+o.type;return o.type},wa=()=>{let o=t.getBoundingClientRect();return o.bottom>0&&o.top<(innerHeight||1)},Zi=/^(USE_|DOUBLE_SIDED|FLAT_SHADED|FLIP_SIDED|DEPTH_PACKING|TONE_MAPPING|ALPHATEST|ALPHAHASH|PREMULTIPLIED|OPAQUE|SHADOWMAP_TYPE_)/;function Qa(o,n){let i=v.getContext(),u=i.getShaderSource(o.fragmentShader)||"",y=i.getShaderSource(o.vertexShader)||"",P=[];for(let it of(y+`
`+u).split(`
`)){let mt=/^#define ([A-Z][A-Z0-9_]*)\s*(\S*)\s*$/.exec(it);if(mt&&Zi.test(mt[1])){let Ie=mt[1].replace(/^USE_/,"").replace(/^SHADOWMAP_TYPE_/,"shadow:").toLowerCase();P.includes(Ie)||P.push(Ie)}}if(n&&n.defines)for(let it in n.defines)P.push(it+"="+n.defines[it]);let re=it=>+(it.exec(u)||[0,0])[1],_e=re(/uniform DirectionalLight directionalLights\[ (\d+) \]/),Be=re(/uniform PointLight pointLights\[ (\d+) \]/),ot=re(/uniform HemisphereLight hemisphereLights\[ (\d+) \]/),st=re(/uniform sampler2D directionalShadowMap\[ (\d+) \]/);return _e&&P.push("dir"+_e),Be&&P.push("pt"+Be),ot&&P.push("hemi"+ot),st&&P.push("dirshadow"+st),{type:/#define SHADER_TYPE (\w+)/.exec(u)?.[1]||n&&n.type||"?",defs:P.join(" ").slice(0,110),lines:u.split(`
`).length,loops:(u.match(/\bfor\s*\(/g)||[]).length}}let Za=Ht?[]:null;function Rn(o){let n=performance.now(),i=wa(),u=n-vo<500;return console.log(`[film warm] ${o} start ${n.toFixed(0)} ms  canvas ${i?"on":"off"} screen  scrolled-500ms ${u?"yes":"no"}`),{label:o,slices:[],inScroll:0,onScr:0}}function Ri(o){o.slices.sort((n,i)=>i.ms-n.ms);for(let n of o.slices.slice(0,6)){let i=n.items.reduce((P,re)=>re.ms>P.ms?re:P),u=i.p?Qa(i.p,i.m):null,y=i.m&&i.m.name||"-";console.log(`[film warm] ${o.label} slow ${n.ms.toFixed(0)} ms  ${y} (${u?u.type:i.m?i.m.type:"?"})${i.o&&!y.includes(Wr(i.o))?" obj="+Wr(i.o):""}${n.items.length>1?" +"+(n.items.length-1)+" leaves":""}${i.fresh?"":" (no new program)"}  ${u?u.defs+"  frag "+u.lines+" lines "+u.loops+" loops":""}`)}}async function Ra(o,n,i,u=_e=>v.compile(_e,L,j),{idle:y=!1,quick:P=!1,info:re=_e=>({o:_e,m:_e.material})}={}){let _e=performance.now(),Be=new Set,ot=v.info.programs.length,st=0,dt=0,it=0,mt=0,Ie=0;for(let xt of n){let Bt=re(xt);for(let no of Array.isArray(Bt.m)?Bt.m:Bt.m?[Bt.m]:[])no.name||(no.name=o+"."+(Bt.o?Wr(Bt.o):"fullscreen")),Qi(no)}let Ee=Ht?Rn(o):null;for(;st<n.length&&!Ot;){let xt=!1;if(y&&(xt=await Ya(P),Ot))break;let Bt=performance.now(),no=Ee&&{ms:0,items:[]};it++,Ee&&(Bt-vo<500&&mt++,wa()&&Ie++,Za.push({label:o,t:Bt,since:Bt-vo,idle:xt})),i(()=>{do{let lt=n[st++],St=Ee?performance.now():0,Xt=Ee?v.info.programs.length:0,Yt=null;for(let lo of u(lt)){let po=v.properties.get(lo).currentProgram;po&&(po.getUniforms(),Be.add(po.cacheKey),Ee&&!Yt&&v.info.programs.length>Xt&&(Yt={p:po,m:lo}))}if(Ee){let lo=re(lt);no.items.push({o:lo.o,m:Yt?Yt.m:lo.m,p:Yt?Yt.p:null,fresh:!!Yt,ms:performance.now()-St})}}while(st<n.length&&performance.now()-Bt<Ki)});let Eo=performance.now()-Bt;dt=Math.max(dt,Eo),Z.warm(),Ee&&(no.ms=Eo,Ee.slices.push(no)),st<n.length&&!xt&&await _o()}Ht&&(console.log(`[film warm] ${o}: ${Be.size} programs (${v.info.programs.length-ot} compiled new), ${n.length} leaves, ${(performance.now()-_e).toFixed(0)} ms, longest slice ${dt.toFixed(0)} ms, ${it} slices, ${mt} started within 500 ms of input, ${Ie} with the canvas in view${y?", idle-gated":""}`),Ri(Ee))}let ba=()=>[...to,$,...Y?[Y.group]:[],...W.entryRoots()];function jo(o,n){let i=[Le.group,K,xe,...ba()],u=i.map(P=>P.visible),y=v.getRenderTarget();Le.group.visible=o==="site",K.visible=o==="colony",xe.visible=o==="space";for(let P of ba())P.visible=o==="space";v.setRenderTarget(Xi);try{return n()}finally{i.forEach((P,re)=>P.visible=u[re]),v.setRenderTarget(y),v.compile(Gr,L,j)}}function jr(o){let n=[],i=Qo;jo(o,()=>{o==="colony"&&x.api.build(0,0);for(let u of o==="site"?[Le.group]:o==="colony"?[K,...W.entryRoots()]:ba())u.traverse(y=>{n.push([y,y.visible,y.frustumCulled]),y.visible=!0,y.frustumCulled=!1});try{Nr(o==="site"),v.compile(Gr,L,j),v.shadowMap.needsUpdate=o!=="space",v.render(j,L)}finally{for(let[u,y,P]of n)u.visible=y,u.frustumCulled=P}}),i&&Nr(i==="site"),Bo=!0}async function Ji(){let o=v.render,n=new Map;v.render=i=>{let u=i.material,y=v.getRenderTarget(),P=u&&u.uuid+(y?"r":"s");u&&!n.has(P)&&n.set(P,{obj:i,m:u,rt:y})};try{ne.warm({fx:g})}finally{v.render=o}await Ra("post",[...n.values()],i=>{let u=v.getRenderTarget();try{i()}finally{v.setRenderTarget(u)}},i=>{let u=i.obj.material;i.obj.material=i.m,v.setRenderTarget(i.rt);try{return v.compile(i.obj,L)}finally{i.obj.material=u}},{idle:!0,quick:!0,info:i=>({o:null,m:i.m})})}let Ja=(o,n)=>{let i=performance.now(),u=v.info.programs.length,y=Ht?Rn(o):null;if(n(),Z.warm(),Ht){console.log(`[film warm] ${o}: ${(performance.now()-i).toFixed(0)} ms, +${v.info.programs.length-u} programs`);for(let P of v.info.programs.slice(u)){let re=Qa(P);console.log(`[film warm] ${o} new  ${P.name||"-"} (${re.type})  ${re.defs}  frag ${re.lines} lines ${re.loops} loops`)}}};async function qr(o){if(Wo)return;let n=await Ya(!0);if(Ht){let i=performance.now();Za.push({label:o,t:i,since:i-vo,idle:n})}}function Jn(o){let n=v.info.programs.map(u=>{let y=Qa(u);return{n:u.name||"-",...y}}),i=(u,y)=>`#${y+1} ${u.n} (${u.type}) ${u.defs}  frag ${u.lines} lines ${u.loops} loops`;console.log(`[film warm] top 5 of ${n.length} programs by frag lines (${o}): `+[...n].sort((u,y)=>y.lines-u.lines).slice(0,5).map(i).join(" | ")),console.log(`[film warm] top 5 of ${n.length} programs by loops (${o}): `+[...n].sort((u,y)=>y.loops-u.loops||y.lines-u.lines).slice(0,5).map(i).join(" | "))}async function _i(){if(await ae,Wo){let o=[];jo("site",()=>o.push(xa(Le.group))),jo("space",()=>{for(let n of ba())o.push(xa(n))}),await Promise.race([Promise.all(o),Ir(1500)])}else if(await Ra("site",Tr([Le.group]),o=>jo("site",o),void 0,{idle:!0,quick:!0}),await Ra("space",Tr(ba()),o=>jo("space",o),void 0,{idle:!0,quick:!0}),Ot)return;await qr("throwaway site"),!Ot&&(Ja("throwaway site",()=>jr("site")),Wo||await _o(),await qr("throwaway space"),!Ot&&(Ja("throwaway space",()=>jr("space")),!(!Wo&&(await _o(),await Ji(),await _o(),Ot))&&(await qr("post.warm"),!Ot&&(Ja("post.warm",()=>ne.warm({fx:g})),Ht&&Jn("ready")))))}let _n=!1;async function Hn(){if(Ot)return;let o=n=>jo("colony",()=>{x.api.build(0,0);let i=[];for(let u of[K,...W.entryRoots()])u.traverse(y=>{i.push([y,y.visible]),y.visible=!0});try{return n()}finally{for(let[u,y]of i)u.visible=y}});if(Wo){let n;o(()=>{n=Promise.all([xa(K),...W.entryRoots().map(xa)])}),await Promise.race([n,Ir(1500)])}else await Ra("colony",Tr([K,...W.entryRoots()]),o,void 0,{idle:!0});await new Promise(n=>To(n,Ro)),!Wo&&!Ot&&await Ya(),!Ot&&Qo!=="colony"&&Ja("throwaway colony",()=>jr("colony")),_n=!0,Ht&&Jn("colony warmed"),ds&&Hi()}async function Hi(){let o=async()=>{for(;!Ot&&(performance.now()-vo<qa||wa());)await Ir(250);return!Ot};try{let{runFFBench:n}=await import("./ffbench-V3LVOL5L.js");Ot||await n({renderer:v,calm:o,isDead:()=>Ot})}catch(n){console.warn("[ffbench] failed",n)}}let Ei=Promise.all([W.ready,Le.ready,ae]).then(()=>_i()).then(()=>{Pr=!0,To(qi)}),Ho=null;function En(){h=Math.max(1,t.clientWidth),f=Math.max(1,t.clientHeight),v.setSize(h,f,!1),ne.setSize(h,f),L.aspect=h/f,L.updateProjectionMatrix(),ht=null,Go&&(Go=!1,L.clearViewOffset()),Z.reset()}Ho=new ResizeObserver(()=>{En()}),Ho.observe(t),Ho.observe(r),At&&Ho.observe(At),document.fonts?.ready.then(()=>{ht=null});let Xr=()=>{ht=null};addEventListener("load",Xr);let $n=new URLSearchParams(location.search),es=$n.get("fps"),ts=es==null?-1:Math.max(0,+es||0),Kr=Math.max(0,+$n.get("idle")||0),os=new Float32Array(31),as=new Float32Array(31),_a=0,Yr=0,$i=0,Qr=0,Co=0,rs=-1,Zr=0,Rr=0;function ns(o,n){o>0&&o<.1&&(os[$i++%31]=o,++Qr>=30&&Qr%15===0&&(as.set(os),Co=as.sort()[15]));let i=scrollY;i!==rs&&(rs=i,Zr=n);let u=Kr&&n-Zr>400?Kr:0,y=ts>=0?ts:Co>0&&1/Co>=110?1/(2*Co):0;return u&&(!y||u<y)&&(y=u),y&&Co>0?Math.max(1,Math.round(1/(Co*y))):1}function ss(o){if(!(!Na||!Pr||Ot)){o=Math.max(0,o||0);{let n=scrollY;n!==Ve&&(Ve=n,we=performance.now())}if(!Vo&&!la){let n=performance.now(),i=ns(o,n);if(_a+=o,Yr++,++Rr<i)return;Rr=0,o=_a,_a=0,Yr=0,Me||(ua+=Math.min(o,1/15)),Kr&&n-Zr>400||Z.frame(o*1e3)}else _a=0,Yr=0,Rr=0,Me||(ua+=Math.min(o,1/15)),Z.frame(o*1e3/(Vo?2:1));Pe&&Fe(o),ge.poll(),ge.begin();try{Ti(Math.min(.05,o))}finally{ge.end()}}}let Jr=null,is=o=>{if(ca=requestAnimationFrame(is),Jr){Jr();return}let n=Va?(o-Va)/1e3:1/60;Va=o,ss(n)};return{ready:Ei,canvas:se,renderer:v,post:ne,scene:j,cam:L,aircraft:ve,flight:We,perf:Z,get warmed(){return _n},get warmSlices(){return Za},get shrouds(){return Xn},start(o=!1,n=null){Na||(Na=!0,Di=o,Jr=n,la=!0,Va=0,o||(ca=requestAnimationFrame(is)))},stop(){Na=!1,ca&&(cancelAnimationFrame(ca),ca=0)},step:ss,resize:En,relayout:Xr,setOverlap(o){Vo=!!o},setSeam(o){da=o&&o.length>=3?o:null},snap(){la=!0},get pace(){return{hz:Co?+(1/Co).toFixed(1):0,every:Math.max(1,Qr<30?1:ns(0,performance.now()))}},tune:J,look:bn,get freeze(){return Me},set freeze(o){Me=!!o},yOfClock(o){ht||fo();let n=ie.k;return o<=-1?gt(n.yA,n.yE,Nt(o+2)):this.yOf(Math.min(o,Fo))},setClock(o){ua=o},yOf(o){ht||fo();let n=0,i=ht.yEnd;for(let u=0;u<50;u++){let y=(n+i)/2;ht.S(y)<o?n=y:i=y}return(n+i)/2},get state(){return{y:Kt,v:Cr,t:ua,s:Oo,S:Je,mode:Ft,beat:Nn(),colonyDone:x.done,programs:v.info.programs.length,layout:ht&&{yEnd:ht.yEnd,vh:ht.vh},touch:Or.on,yT:ht?-Pt(r).top:0,dof:{k:ja.k,maxblur:ja.mb,focus:Ao.focus},g:+ha.toFixed(4),gL:+ho.toFixed(4),over:+No.toFixed(4),edge:+bo.k.toFixed(3),end:+ye(Je,bt).toFixed(4),overlap:Vo,seam:da&&da.map(o=>+o.toFixed(3)),perf:{level:Z.level,ceil:Z.ceil,p90:Z.state.p90,gpu:Z.state.gpu,capped:Z.state.capped,steps:Z.state.steps,pr:v.getPixelRatio(),post:ne.getQuality(),shadow:D.shadow.mapSize.x,every:Ua,keep:G},mars:{star:Ne.visible?+rt.uI.value.toFixed(3):0,disc:W.mars.visible},site:Oo<1?{hour:+de.hour.toFixed(2),g:+de.g.toFixed(3),dist:Math.round(de.dist),world:de.world,exp:+v.toneMappingExposure.toFixed(3)}:null}},dispose(){Ot=!0,this.stop(),Ho&&Ho.disconnect(),removeEventListener("mousemove",Pn),Ga.removeEventListener?.("change",zn),removeEventListener("load",Xr);for(let o of Tn)removeEventListener(o,Gn,{capture:!0});jn();for(let o of["Ls","Rs"])Zt&&Zt[o]&&(Zt[o].style.transform="");ve.dispose(),j.traverse(o=>{o.geometry&&o.geometry.dispose()}),ge.dispose(),v.dispose(),se.remove()}}}export{Pu as createFilm};
