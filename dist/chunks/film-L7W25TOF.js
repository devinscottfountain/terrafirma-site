import{a as Yr}from"./chunk-76JC7EWI.js";import{a as Qr}from"./chunk-ESPVG2UW.js";import{a as rs,b as ns,c as ss,e as is}from"./chunk-QFJDWQMK.js";import{a as So}from"./chunk-4CI7YULG.js";import"./chunk-4C5RVMER.js";import{a as os,b as as}from"./chunk-UHDMM4V2.js";import{a as Xr,b as es,c as no,d as Ka,e as Ya,g as Kr,h as ts}from"./chunk-NHIQGXSA.js";import"./chunk-FCTCDFK5.js";import{m as ls}from"./chunk-IPFIGNCI.js";import"./chunk-VC46IEJQ.js";import{Clock as Xi,HalfFloatType as Ki,NoBlending as Yi,Vector2 as fs,WebGLRenderTarget as Qi}from"three";var Qa={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};import{ShaderMaterial as us,UniformsUtils as qi}from"three";import{BufferGeometry as Ii,Float32BufferAttribute as cs,OrthographicCamera as Gi,Mesh as Ti}from"three";var Kt=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Wi=new Gi(-1,1,1,-1,0,1),Zr=class extends Ii{constructor(){super(),this.setAttribute("position",new cs([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new cs([0,2,0,0,2,0],2))}},ji=new Zr,_t=class{constructor(t){this._mesh=new Ti(ji,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,Wi)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var Ho=class extends Kt{constructor(t,r){super(),this.textureID=r!==void 0?r:"tDiffuse",t instanceof us?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=qi.clone(t.uniforms),this.material=new us({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new _t(this.material)}render(t,r,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(r),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var wa=class extends Kt{constructor(t,r){super(),this.scene=t,this.camera=r,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,r,i){let o=t.getContext(),c=t.state;c.buffers.color.setMask(!1),c.buffers.depth.setMask(!1),c.buffers.color.setLocked(!0),c.buffers.depth.setLocked(!0);let A,w;this.inverse?(A=0,w=1):(A=1,w=0),c.buffers.stencil.setTest(!0),c.buffers.stencil.setOp(o.REPLACE,o.REPLACE,o.REPLACE),c.buffers.stencil.setFunc(o.ALWAYS,A,4294967295),c.buffers.stencil.setClear(w),c.buffers.stencil.setLocked(!0),t.setRenderTarget(i),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(r),this.clear&&t.clear(),t.render(this.scene,this.camera),c.buffers.color.setLocked(!1),c.buffers.depth.setLocked(!1),c.buffers.color.setMask(!0),c.buffers.depth.setMask(!0),c.buffers.stencil.setLocked(!1),c.buffers.stencil.setFunc(o.EQUAL,1,4294967295),c.buffers.stencil.setOp(o.KEEP,o.KEEP,o.KEEP),c.buffers.stencil.setLocked(!0)}},Za=class extends Kt{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var Ja=class{constructor(t,r){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),r===void 0){let i=t.getSize(new fs);this._width=i.width,this._height=i.height,r=new Qi(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Ki}),r.texture.name="EffectComposer.rt1"}else this._width=r.width,this._height=r.height;this.renderTarget1=r,this.renderTarget2=r.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Ho(Qa),this.copyPass.material.blending=Yi,this.clock=new Xi}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,r){this.passes.splice(r,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let r=this.passes.indexOf(t);r!==-1&&this.passes.splice(r,1)}isLastEnabledPass(t){for(let r=t+1;r<this.passes.length;r++)if(this.passes[r].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());let r=this.renderer.getRenderTarget(),i=!1;for(let o=0,c=this.passes.length;o<c;o++){let A=this.passes[o];if(A.enabled!==!1){if(A.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(o),A.render(this.renderer,this.writeBuffer,this.readBuffer,t,i),A.needsSwap){if(i){let w=this.renderer.getContext(),F=this.renderer.state.buffers.stencil;F.setFunc(w.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),F.setFunc(w.EQUAL,1,4294967295)}this.swapBuffers()}wa!==void 0&&(A instanceof wa?i=!0:A instanceof Za&&(i=!1))}}this.renderer.setRenderTarget(r)}reset(t){if(t===void 0){let r=this.renderer.getSize(new fs);this._pixelRatio=this.renderer.getPixelRatio(),this._width=r.width,this._height=r.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,r){this._width=t,this._height=r;let i=this._width*this._pixelRatio,o=this._height*this._pixelRatio;this.renderTarget1.setSize(i,o),this.renderTarget2.setSize(i,o);for(let c=0;c<this.passes.length;c++)this.passes[c].setSize(i,o)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};import{AdditiveBlending as Ji,Color as ds,HalfFloatType as Jr,MeshBasicMaterial as Ri,ShaderMaterial as Ra,UniformsUtils as ms,Vector2 as Ao,Vector3 as ya,WebGLRenderTarget as Rr}from"three";import{Color as Zi}from"three";var hs={name:"LuminosityHighPassShader",shaderID:"luminosityHighPass",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Zi(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var Eo=class e extends Kt{constructor(t,r,i,o){super(),this.strength=r!==void 0?r:1,this.radius=i,this.threshold=o,this.resolution=t!==void 0?new Ao(t.x,t.y):new Ao(256,256),this.clearColor=new ds(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let c=Math.round(this.resolution.x/2),A=Math.round(this.resolution.y/2);this.renderTargetBright=new Rr(c,A,{type:Jr}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let L=0;L<this.nMips;L++){let P=new Rr(c,A,{type:Jr});P.texture.name="UnrealBloomPass.h"+L,P.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(P);let g=new Rr(c,A,{type:Jr});g.texture.name="UnrealBloomPass.v"+L,g.texture.generateMipmaps=!1,this.renderTargetsVertical.push(g),c=Math.round(c/2),A=Math.round(A/2)}let w=hs;this.highPassUniforms=ms.clone(w.uniforms),this.highPassUniforms.luminosityThreshold.value=o,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Ra({uniforms:this.highPassUniforms,vertexShader:w.vertexShader,fragmentShader:w.fragmentShader}),this.separableBlurMaterials=[];let F=[3,5,7,9,11];c=Math.round(this.resolution.x/2),A=Math.round(this.resolution.y/2);for(let L=0;L<this.nMips;L++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(F[L])),this.separableBlurMaterials[L].uniforms.invSize.value=new Ao(1/c,1/A),c=Math.round(c/2),A=Math.round(A/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=r,this.compositeMaterial.uniforms.bloomRadius.value=.1;let x=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=x,this.bloomTintColors=[new ya(1,1,1),new ya(1,1,1),new ya(1,1,1),new ya(1,1,1),new ya(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;let I=Qa;this.copyUniforms=ms.clone(I.uniforms),this.blendMaterial=new Ra({uniforms:this.copyUniforms,vertexShader:I.vertexShader,fragmentShader:I.fragmentShader,blending:Ji,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new ds,this.oldClearAlpha=1,this.basic=new Ri,this.fsQuad=new _t(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,r){let i=Math.round(t/2),o=Math.round(r/2);this.renderTargetBright.setSize(i,o);for(let c=0;c<this.nMips;c++)this.renderTargetsHorizontal[c].setSize(i,o),this.renderTargetsVertical[c].setSize(i,o),this.separableBlurMaterials[c].uniforms.invSize.value=new Ao(1/i,1/o),i=Math.round(i/2),o=Math.round(o/2)}render(t,r,i,o,c){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();let A=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),c&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=i.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let w=this.renderTargetBright;for(let F=0;F<this.nMips;F++)this.fsQuad.material=this.separableBlurMaterials[F],this.separableBlurMaterials[F].uniforms.colorTexture.value=w.texture,this.separableBlurMaterials[F].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[F]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[F].uniforms.colorTexture.value=this.renderTargetsHorizontal[F].texture,this.separableBlurMaterials[F].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[F]),t.clear(),this.fsQuad.render(t),w=this.renderTargetsVertical[F];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,c&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(i),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=A}getSeperableBlurMaterial(t){let r=[];for(let i=0;i<t;i++)r.push(.39894*Math.exp(-.5*i*i/(t*t))/t);return new Ra({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new Ao(.5,.5)},direction:{value:new Ao(.5,.5)},gaussianCoefficients:{value:r}},vertexShader:`varying vec2 vUv;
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
				}`})}getCompositeMaterial(t){return new Ra({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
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
				}`})}};Eo.BlurDirectionX=new Ao(1,0);Eo.BlurDirectionY=new Ao(0,1);import{Color as _i,HalfFloatType as Hi,MeshDepthMaterial as Ei,NearestFilter as vs,NoBlending as $i,RGBADepthPacking as el,ShaderMaterial as tl,UniformsUtils as ol,WebGLRenderTarget as al}from"three";var _a={name:"BokehShader",defines:{DEPTH_PACKING:1,PERSPECTIVE_CAMERA:1},uniforms:{tColor:{value:null},tDepth:{value:null},focus:{value:1},aspect:{value:1},aperture:{value:.025},maxblur:{value:.01},nearClip:{value:1},farClip:{value:1e3}},vertexShader:`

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

		}`};var Ha=class extends Kt{constructor(t,r,i){super(),this.scene=t,this.camera=r;let o=i.focus!==void 0?i.focus:1,c=i.aperture!==void 0?i.aperture:.025,A=i.maxblur!==void 0?i.maxblur:1;this.renderTargetDepth=new al(1,1,{minFilter:vs,magFilter:vs,type:Hi}),this.renderTargetDepth.texture.name="BokehPass.depth",this.materialDepth=new Ei,this.materialDepth.depthPacking=el,this.materialDepth.blending=$i;let w=_a,F=ol.clone(w.uniforms);F.tDepth.value=this.renderTargetDepth.texture,F.focus.value=o,F.aspect.value=r.aspect,F.aperture.value=c,F.maxblur.value=A,F.nearClip.value=r.near,F.farClip.value=r.far,this.materialBokeh=new tl({defines:Object.assign({},w.defines),uniforms:F,vertexShader:w.vertexShader,fragmentShader:w.fragmentShader}),this.uniforms=F,this.fsQuad=new _t(this.materialBokeh),this._oldClearColor=new _i}render(t,r,i){this.scene.overrideMaterial=this.materialDepth,t.getClearColor(this._oldClearColor);let o=t.getClearAlpha(),c=t.autoClear;t.autoClear=!1,t.setClearColor(16777215),t.setClearAlpha(1),t.setRenderTarget(this.renderTargetDepth),t.clear(),t.render(this.scene,this.camera),this.uniforms.tColor.value=i.texture,this.uniforms.nearClip.value=this.camera.near,this.uniforms.farClip.value=this.camera.far,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(r),t.clear(),this.fsQuad.render(t)),this.scene.overrideMaterial=null,t.setClearColor(this._oldClearColor),t.setClearAlpha(o),t.autoClear=c}setSize(t,r){this.materialBokeh.uniforms.aspect.value=t/r,this.renderTargetDepth.setSize(t,r)}dispose(){this.renderTargetDepth.dispose(),this.materialDepth.dispose(),this.materialBokeh.dispose(),this.fsQuad.dispose()}};import{HalfFloatType as ps,LinearFilter as rl,NearestFilter as gs,ShaderMaterial as Hr,Texture as xs,UniformsUtils as Er,WebGLRenderTarget as bs}from"three";import{Vector2 as _r}from"three";var Ma={name:"SMAAEdgesShader",defines:{SMAA_THRESHOLD:"0.1"},uniforms:{tDiffuse:{value:null},resolution:{value:new _r(1/1024,1/512)}},vertexShader:`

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

		}`},Sa={name:"SMAAWeightsShader",defines:{SMAA_MAX_SEARCH_STEPS:"8",SMAA_AREATEX_MAX_DISTANCE:"16",SMAA_AREATEX_PIXEL_SIZE:"( 1.0 / vec2( 160.0, 560.0 ) )",SMAA_AREATEX_SUBTEX_SIZE:"( 1.0 / 7.0 )"},uniforms:{tDiffuse:{value:null},tArea:{value:null},tSearch:{value:null},resolution:{value:new _r(1/1024,1/512)}},vertexShader:`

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

		}`},Ea={name:"SMAABlendShader",uniforms:{tDiffuse:{value:null},tColor:{value:null},resolution:{value:new _r(1/1024,1/512)}},vertexShader:`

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

		}`};var $a=class extends Kt{constructor(t,r){super(),this.edgesRT=new bs(t,r,{depthBuffer:!1,type:ps}),this.edgesRT.texture.name="SMAAPass.edges",this.weightsRT=new bs(t,r,{depthBuffer:!1,type:ps}),this.weightsRT.texture.name="SMAAPass.weights";let i=this,o=new Image;o.src=this.getAreaTexture(),o.onload=function(){i.areaTexture.needsUpdate=!0},this.areaTexture=new xs,this.areaTexture.name="SMAAPass.area",this.areaTexture.image=o,this.areaTexture.minFilter=rl,this.areaTexture.generateMipmaps=!1,this.areaTexture.flipY=!1;let c=new Image;c.src=this.getSearchTexture(),c.onload=function(){i.searchTexture.needsUpdate=!0},this.searchTexture=new xs,this.searchTexture.name="SMAAPass.search",this.searchTexture.image=c,this.searchTexture.magFilter=gs,this.searchTexture.minFilter=gs,this.searchTexture.generateMipmaps=!1,this.searchTexture.flipY=!1,this.uniformsEdges=Er.clone(Ma.uniforms),this.uniformsEdges.resolution.value.set(1/t,1/r),this.materialEdges=new Hr({defines:Object.assign({},Ma.defines),uniforms:this.uniformsEdges,vertexShader:Ma.vertexShader,fragmentShader:Ma.fragmentShader}),this.uniformsWeights=Er.clone(Sa.uniforms),this.uniformsWeights.resolution.value.set(1/t,1/r),this.uniformsWeights.tDiffuse.value=this.edgesRT.texture,this.uniformsWeights.tArea.value=this.areaTexture,this.uniformsWeights.tSearch.value=this.searchTexture,this.materialWeights=new Hr({defines:Object.assign({},Sa.defines),uniforms:this.uniformsWeights,vertexShader:Sa.vertexShader,fragmentShader:Sa.fragmentShader}),this.uniformsBlend=Er.clone(Ea.uniforms),this.uniformsBlend.resolution.value.set(1/t,1/r),this.uniformsBlend.tDiffuse.value=this.weightsRT.texture,this.materialBlend=new Hr({uniforms:this.uniformsBlend,vertexShader:Ea.vertexShader,fragmentShader:Ea.fragmentShader}),this.fsQuad=new _t(null)}render(t,r,i){this.uniformsEdges.tDiffuse.value=i.texture,this.fsQuad.material=this.materialEdges,t.setRenderTarget(this.edgesRT),this.clear&&t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.materialWeights,t.setRenderTarget(this.weightsRT),this.clear&&t.clear(),this.fsQuad.render(t),this.uniformsBlend.tColor.value=i.texture,this.fsQuad.material=this.materialBlend,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(r),this.clear&&t.clear(),this.fsQuad.render(t))}setSize(t,r){this.edgesRT.setSize(t,r),this.weightsRT.setSize(t,r),this.materialEdges.uniforms.resolution.value.set(1/t,1/r),this.materialWeights.uniforms.resolution.value.set(1/t,1/r),this.materialBlend.uniforms.resolution.value.set(1/t,1/r)}getAreaTexture(){return"data:image/png;base64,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"}getSearchTexture(){return"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEIAAAAhCAAAAABIXyLAAAAAOElEQVRIx2NgGAWjYBSMglEwEICREYRgFBZBqDCSLA2MGPUIVQETE9iNUAqLR5gIeoQKRgwXjwAAGn4AtaFeYLEAAAAASUVORK5CYII="}dispose(){this.edgesRT.dispose(),this.weightsRT.dispose(),this.areaTexture.dispose(),this.searchTexture.dispose(),this.materialEdges.dispose(),this.materialWeights.dispose(),this.materialBlend.dispose(),this.fsQuad.dispose()}};var Aa="varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",$r="vec3 san(vec3 c){ return any(greaterThan(floatBitsToUint(c) & uvec3(0x7fffffffu), uvec3(0x7f800000u))) ? vec3(0.) : min(c,vec3(6e4)); }";function ws(e,t,r){let i=t.getRenderTarget(),o=t.getClearColor(new e.Color),c=t.getClearAlpha();t.setClearColor(0,0);try{for(let A of r)A&&(t.setRenderTarget(A),t.clear(!0,!1,!1))}finally{t.setRenderTarget(i),t.setClearColor(o,c)}}function ys({THREE:e,renderer:t,scene:r,cam:i,cine:o=!0,low:c=!1}){let A=t.getPixelRatio(),w=t.getSize(new e.Vector2),F=Math.max(1,Math.floor(w.x*A)),x=Math.max(1,Math.floor(w.y*A)),I={enabled:!0,shutter:.6,maxLen:.035,minPx:.35,cutDist:400,cutAngle:.7,active:!1},L={enabled:!0,min:.55,max:1.35,ref:-2.4,strength:.5,rateToBright:2.4,rateToDark:.7,linear:1,lumMin:.03,lumMax:24},P={enabled:!1,amount:.65,clamp:.15,depthTol:.06,cutAngle:.5,active:!1},g={enabled:!1,radius:.03,intensity:1,bias:.12,maxPx:48,debug:!1,active:!1},h=new URLSearchParams(location.search).get("hdr")==="rg11b10",G=k=>(h&&(k.texture.internalFormat="R11F_G11F_B10F"),k);if(h){let k=t.getContext(),d=k.texImage2D;k.texImage2D=function(){return arguments.length>=9&&arguments[2]===k.R11F_G11F_B10F&&arguments[6]===k.RGBA&&(arguments[6]=k.RGB),d.apply(k,arguments)}}let J=new Ja(t);G(J.renderTarget1),G(J.renderTarget2),J.renderTarget1.depthBuffer=J.renderTarget2.depthBuffer=!1;class Ae extends Kt{constructor(){super(),this.needsSwap=!1,this.useRT=!1,this.jx=0,this.jy=0,this.rt=G(new e.WebGLRenderTarget(F,x,{type:e.HalfFloatType,depthTexture:new e.DepthTexture(F,x)}))}render(d,B,W){let Z=d.autoClear;if(d.autoClear=!1,d.setRenderTarget(this.useRT?this.rt:W),d.clear(!0,!0,!0),this.jx||this.jy){let j=i.projectionMatrix.elements,ae=j[8],we=j[9],xe=this.rt;j[8]+=2*this.jx/xe.width,j[9]+=2*this.jy/xe.height;try{d.render(r,i)}finally{j[8]=ae,j[9]=we}}else d.render(r,i);d.autoClear=Z}setSize(d,B){this.rt.setSize(d,B),this.rt.depthTexture.image.width=d,this.rt.depthTexture.image.height=B}}let R=new Ae;J.addPass(R);let y=`
    uniform float near; uniform float far;
    float viewZ(float d){ return (near*far)/((far-near)*d-far); } // perspective depth -> view z (negative)`,E="float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715)))); }";class Me extends Kt{constructor(){super(),this.blur=!1,this.histOk=!1,this.histVP=new e.Matrix4,this.histRel=new e.Matrix4,this.invVP=new e.Matrix4,this.w=F,this.h=x,this.hist=null,this.tmp=null,this.aoA=null,this.aoB=null;let d=(B,W)=>new e.ShaderMaterial({uniforms:B,vertexShader:Aa,depthTest:!1,depthWrite:!1,fragmentShader:W});this.u={tColor:{value:null},tDepth:{value:null},invVP:{value:new e.Matrix4},prevVP:{value:new e.Matrix4},scale:{value:.5},maxLen:{value:.035},res:{value:new e.Vector2(F,x)}},this.mBlur=d(this.u,`
        uniform sampler2D tColor; uniform sampler2D tDepth; uniform mat4 invVP; uniform mat4 prevVP; uniform float scale; uniform float maxLen; uniform vec2 res; varying vec2 vUv;
        ${E}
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
          gl_FragColor=vec4(acc/n,1.); }`),this.mCopy=d({tColor:{value:null}},"uniform sampler2D tColor; varying vec2 vUv; void main(){ gl_FragColor=vec4(texture2D(tColor,vUv).rgb,1.); }"),this.uT={tColor:{value:null},tDepth:{value:null},tHist:{value:null},invVP:{value:null},histVP:{value:null},res:{value:new e.Vector2(F,x)},near:{value:1},far:{value:1e3},w:{value:.65},clampK:{value:.15},tol:{value:.06},valid:{value:0}},this.mTrail=d(this.uT,`
        uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tHist; uniform mat4 invVP; uniform mat4 histVP; uniform vec2 res;
        uniform float w, clampK, tol, valid; varying vec2 vUv;
        ${y}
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
          gl_FragColor=vec4(mix(c,h,w*(1.-disocc)),zl); }`),this.uAO={tDepth:{value:null},res:{value:new e.Vector2(F,x)},near:{value:1},far:{value:1e3},pInv:{value:new e.Vector2(1,1)},projScale:{value:500},radius:{value:.02},intensity:{value:1},bias:{value:.12},maxPx:{value:48}},this.mAO=d(this.uAO,`
        uniform sampler2D tDepth; uniform vec2 res; uniform vec2 pInv; uniform float projScale, radius, intensity, bias, maxPx; varying vec2 vUv;
        ${y}
        ${E}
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
          gl_FragColor=vec4(clamp(1.-intensity*occ/3.,0.,1.),-P.z,0.,1.); }`),this.uAOB={tAO:{value:null},dir:{value:new e.Vector2(1,0)},hres:{value:new e.Vector2(F>>1,x>>1)}},this.mAOBlur=d(this.uAOB,`
        uniform sampler2D tAO; uniform vec2 dir; uniform vec2 hres; varying vec2 vUv;
        void main(){
          ivec2 p=ivec2(gl_FragCoord.xy), mx=ivec2(hres)-1; vec2 c=texelFetch(tAO,p,0).xy; float s=c.x, ws=1., k=1./(.03*c.y);
          for(int i=-4;i<=4;i++){ if(i==0) continue;
            vec2 t=texelFetch(tAO,clamp(p+ivec2(dir)*i,ivec2(0),mx),0).xy;
            float wt=exp(-float(i*i)*.125)*max(0.,1.-abs(t.y-c.y)*k); s+=t.x*wt; ws+=wt; }
          gl_FragColor=vec4(s/ws,c.y,0.,1.); }`),this.uAOC={tColor:{value:null},tDepth:{value:null},tAO:{value:null},hres:{value:new e.Vector2(F>>1,x>>1)},near:{value:1},far:{value:1e3},dbg:{value:0}},this.mAOComp=d(this.uAOC,`
        uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tAO; uniform vec2 hres; uniform float dbg; varying vec2 vUv;
        ${y}
        void main(){
          vec4 c=texture2D(tColor,vUv); float d=texture2D(tDepth,vUv).x;
          if(d>=.999999){ gl_FragColor=vec4(c.rgb,1.); return; }
          float z=-viewZ(d), k=1./(.03*z);
          vec2 hp=vUv*hres-.5, f=fract(hp); ivec2 b=ivec2(floor(hp)), mx=ivec2(hres)-1;
          float s=0., ws=1e-4;                                    // joint bilateral upsample: bilinear weights x depth similarity
          for(int y=0;y<2;y++) for(int x=0;x<2;x++){
            vec2 t=texelFetch(tAO,clamp(b+ivec2(x,y),ivec2(0),mx),0).xy;
            float wt=(x==0?1.-f.x:f.x)*(y==0?1.-f.y:f.y)*max(1e-3,1.-abs(t.y-z)*k); s+=t.x*wt; ws+=wt; }
          gl_FragColor=vec4(dbg>.5 ? vec3(.6*s/ws) : c.rgb*(s/ws),1.); }`),this.fsQuad=new _t(this.mCopy),this.taa=!1,this.direct=!1,this.outTex=null,this.mTaa=null}draw(d,B,W){this.fsQuad.material=B,d.setRenderTarget(W),this.fsQuad.render(d)}alloc(){let d=(Z,j,ae,we=!0)=>{let xe=new e.WebGLRenderTarget(Z,j,{type:e.HalfFloatType,depthBuffer:!1,minFilter:ae,magFilter:ae});return we?G(xe):xe},B=Math.max(1,this.w>>1),W=Math.max(1,this.h>>1);(P.enabled||this.taa)&&!this.hist&&(this.hist=[d(this.w,this.h,e.LinearFilter),d(this.w,this.h,e.LinearFilter)],this.histOk=!1,this.zeroHist=!0),g.enabled&&!this.aoA&&(this.aoA=d(B,W,e.NearestFilter,!1),this.aoB=d(B,W,e.NearestFilter,!1)),g.enabled&&(P.enabled||this.taa||this.blur)&&!this.tmp&&(this.tmp=d(this.w,this.h,e.LinearFilter))}render(d,B){this.alloc(),this.zeroHist&&this.hist&&(ws(e,d,this.hist),this.zeroHist=!1);let W=R.rt.depthTexture,Z=R.rt.texture,j=!1,ae=i.near,we=i.far,xe=!P.enabled&&!this.taa&&!this.blur;if(this.outTex=B?B.texture:null,g.enabled){let he=i.projectionMatrix.elements;this.uAO.tDepth.value=W,this.uAO.near.value=ae,this.uAO.far.value=we,this.uAO.pInv.value.set(1/he[0],1/he[5]),this.uAO.projScale.value=.5*this.h*he[5],this.uAO.radius.value=g.radius,this.uAO.intensity.value=g.intensity,this.uAO.bias.value=g.bias,this.uAO.maxPx.value=g.maxPx,this.draw(d,this.mAO,this.aoA),this.uAOB.tAO.value=this.aoA.texture,this.uAOB.dir.value.set(1,0),this.draw(d,this.mAOBlur,this.aoB),this.uAOB.tAO.value=this.aoB.texture,this.uAOB.dir.value.set(0,1),this.draw(d,this.mAOBlur,this.aoA);let ze=this.uAOC;ze.tColor.value=Z,ze.tDepth.value=W,ze.tAO.value=this.aoA.texture,ze.near.value=ae,ze.far.value=we,ze.dbg.value=g.debug?1:0,this.draw(d,this.mAOComp,xe?B:this.tmp),xe?j=!0:Z=this.tmp.texture}if(P.enabled){let he=this.uT,ze=this.hist[0],pe=this.hist[1];he.tColor.value=Z,he.tDepth.value=W,he.tHist.value=ze.texture,he.invVP.value=this.invVP,he.histVP.value=this.histRel,he.near.value=ae,he.far.value=we,he.valid.value=this.histOk?1:0,he.w.value=Math.pow(e.MathUtils.clamp(P.amount,0,.98),e.MathUtils.clamp(ve*60,.25,4)),he.clampK.value=P.clamp,he.tol.value=P.depthTol,this.draw(d,this.mTrail,pe),this.hist[0]=pe,this.hist[1]=ze,this.histVP.copy(le),this.histOk=!0,Z=pe.texture}else if(this.taa){let he=this.mTaa.uniforms,ze=this.hist[0],pe=this.hist[1];he.tColor.value=Z,he.tDepth.value=W,he.tHist.value=ze.texture,he.invVP.value=this.invVP,he.histVP.value=this.histRel,he.valid.value=this.histOk?1:0,this.draw(d,this.mTaa,pe),this.hist[0]=pe,this.hist[1]=ze,this.histVP.copy(le),this.histOk=!0,Z=pe.texture}this.blur?(this.u.tColor.value=Z,this.u.tDepth.value=W,this.draw(d,this.mBlur,B)):!j&&this.direct?this.outTex=Z:j||(this.mCopy.uniforms.tColor.value=Z,this.draw(d,this.mCopy,B))}setSize(d,B){this.w=d,this.h=B,this.u.res.value.set(d,B),this.uT.res.value.set(d,B),this.uAO.res.value.set(d,B);let W=Math.max(1,d>>1),Z=Math.max(1,B>>1);this.uAOB.hres.value.set(W,Z),this.uAOC.hres.value.set(W,Z);for(let j of[this.tmp,...this.hist||[]])j&&j.setSize(d,B);this.hist&&(this.zeroHist=!0);for(let j of[this.aoA,this.aoB])j&&j.setSize(W,Z);this.mTaa&&this.mTaa.uniforms.res.value.set(d,B),this.histOk=!1}dispose(){for(let d of[this.tmp,this.aoA,this.aoB,...this.hist||[]])d&&d.dispose();this.hist=this.tmp=this.aoA=this.aoB=null}}let _=new Me;_.enabled=!1,J.addPass(_);let $=new Ha(r,i,{focus:30,aperture:1e-4,maxblur:.002});$.materialBokeh.defines.DEPTH_PACKING=0,$.materialBokeh.needsUpdate=!0,$.renderTargetDepth.dispose(),$.render=function(k,d,B){let W=this.uniforms;W.tColor.value=_.enabled?B.texture:R.rt.texture,W.tDepth.value=R.rt.depthTexture,W.nearClip.value=i.near,W.farClip.value=i.far,k.setRenderTarget(this.renderToScreen?null:d),this.fsQuad.render(k)},$.setSize=function(k,d){this.uniforms.aspect.value=k/d},J.addPass($);let Be=o?{strength:.6,radius:.5,threshold:.72,separableBlurMaterials:[]}:new Eo(new e.Vector2(F,x),.8,.5,.72);o||J.addPass(Be);class de extends Kt{constructor(){super();let d=(B,W)=>new e.WebGLRenderTarget(B,B,{type:W,depthBuffer:!1,magFilter:e.NearestFilter,minFilter:e.NearestFilter});this.t64=d(64,e.HalfFloatType),this.t8=d(8,e.HalfFloatType),this.t1=d(1,e.HalfFloatType),this.sA=d(1,e.FloatType),this.sB=d(1,e.FloatType),this.first=!0,this.snap=!0,this.mDown=new e.ShaderMaterial({uniforms:{tSrc:{value:null},lumMax:{value:24},lumMin:{value:.03}},vertexShader:Aa,depthTest:!1,fragmentShader:`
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
        }`}),this.fsQuad=new _t(this.mDown),this.dt=1/60,this._cs=null,this._tm=null}pass(d,B,W){this.fsQuad.material=B,d.setRenderTarget(W),this.fsQuad.render(d)}render(d,B,W){if(this.zeroed||(this.zeroed=!0,ws(e,d,[this.sA,this.sB])),this._cs!==d.outputColorSpace||this._tm!==d.toneMapping){this._cs=d.outputColorSpace,this._tm=d.toneMapping;let ae={};e.ColorManagement.getTransfer(this._cs)===e.SRGBTransfer&&(ae.SRGB_TRANSFER="");let we={[e.LinearToneMapping]:"LINEAR_TONE_MAPPING",[e.ReinhardToneMapping]:"REINHARD_TONE_MAPPING",[e.CineonToneMapping]:"CINEON_TONE_MAPPING",[e.ACESFilmicToneMapping]:"ACES_FILMIC_TONE_MAPPING",[e.AgXToneMapping]:"AGX_TONE_MAPPING"}[this._tm];we&&(ae[we]=""),this.mTone.defines=ae,this.mTone.needsUpdate=!0}L.enabled&&(this.mDown.uniforms.tSrc.value=W.texture,this.mDown.uniforms.lumMax.value=L.lumMax,this.mDown.uniforms.lumMin.value=L.lumMin,this.pass(d,this.mDown,this.t64),this.mReduce.uniforms.tSrc.value=this.t64.texture,this.pass(d,this.mReduce,this.t8),this.mReduce.uniforms.tSrc.value=this.t8.texture,this.pass(d,this.mReduce,this.t1));let Z=this.mAdapt.uniforms;Z.tAvg.value=this.t1.texture,Z.tPrev.value=this.sA.texture,Z.dt.value=Math.min(this.dt,.1),Z.base.value=d.toneMappingExposure,Z.ref.value=L.ref,Z.strength.value=L.strength,Z.eMin.value=L.min,Z.eMax.value=L.max,Z.up.value=L.rateToBright,Z.down.value=L.rateToDark,Z.lin.value=L.linear,Z.snap.value=this.snap?1:0,Z.on.value=L.enabled?1:0,this.snap=!1,this.pass(d,this.mAdapt,this.sB);let j=this.sA;this.sA=this.sB,this.sB=j,this.mTone.uniforms.tDiffuse.value=W.texture,this.mTone.uniforms.tExp.value=this.sA.texture,this.pass(d,this.merge?this.mMerge:this.mTone,this.merge||this.renderToScreen?null:B)}}let ke=new de;J.addPass(ke);let fe=new $a(F,x);J.addPass(fe);let be=new Ho({uniforms:{tDiffuse:{value:null},ca:{value:.012},time:{value:0},grain:{value:.045},res:{value:new e.Vector2(F,x)}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`uniform sampler2D tDiffuse; uniform float ca; uniform float time; uniform float grain; uniform vec2 res; varying vec2 vUv;
    void main(){
      vec2 c=vUv-.5; float r2=dot(c,c);
      vec2 uv=.5+c*(1.-0.035*r2);              // barrel, pulls the corners in a touch
      vec2 o=c*r2*ca;                           // fringing grows toward the edges, zero at center
      vec3 col=vec3(texture2D(tDiffuse,uv+o).r, texture2D(tDiffuse,uv).g, texture2D(tDiffuse,uv-o).b);
      col*=mix(1.,smoothstep(0.75,0.12,r2*1.6),0.55); // vignette
      float n=fract(sin(dot(floor(vUv*res)+fract(time*7.31)*91.7,vec2(12.9898,78.233)))*43758.5453);
      col+=(n-.5)*grain*(1.-dot(col,vec3(.33))*0.6); // grain sits mostly in the shadows, like film
      gl_FragColor=vec4(col,1.); }`});o||J.addPass(be);let U=o?sl({THREE:e,renderer:t,cam:i,composer:J,scenePass:R,mbPass:_,dof:$,tonePass:ke,smaa:fe,bloom:Be,FS_VERT:Aa,low:c,hdr:G}):null,le=new e.Matrix4,ge=new e.Matrix4,me=new e.Matrix4,Te=new e.Matrix4,Qe=new e.Matrix4,ue=new e.Vector3,Ve=new e.Vector3,We=new e.Quaternion,Ce=1,Xe=new URLSearchParams(location.search).get("postpr")!=="0",He=!1,ve=1/60,N=!1,C=F;function M(k,d){t.setSize(k,d),i.aspect=k/d,i.updateProjectionMatrix();let B=t.getPixelRatio();C=Math.max(1,Math.floor(k*B)),Xe&&J.setPixelRatio(B),J.setSize(k,d),be.uniforms.res.value.set(k,d),N=!0,U&&U.setSize()}function m({dt:k=1/60,t:d=0,ca:B,focus:W,aperture:Z,maxblur:j}={}){ve=Math.max(k,1e-4),ke.dt=ve,W!==void 0&&($.uniforms.focus.value=W),Z!==void 0&&($.uniforms.aperture.value=Z),j!==void 0&&($.uniforms.maxblur.value=j),B!==void 0&&(be.uniforms.ca.value=B),be.uniforms.time.value=d,U&&(U.time=d);let ae=!!U&&U.taaOn()&&!P.enabled;i.updateMatrixWorld(),le.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),ue.setFromMatrixPosition(i.matrixWorld),Te.makeTranslation(ue.x,ue.y,ue.z),me.copy(le).invert().premultiply(Qe.makeTranslation(-ue.x,-ue.y,-ue.z));let we=!1,xe=He?i.position.distanceTo(Ve):0,he=He?We.angleTo(i.quaternion):0;if(He&&!N&&I.enabled){let Ee=Math.min(Math.max(W===void 0?$.uniforms.focus.value:W,3),60),lt=i.fov*Math.PI/180,xt=(he+xe/Ee)/lt*x,Dt=e.MathUtils.clamp(I.shutter*(1/60)/ve,.15,2);if(xe<I.cutDist&&he<I.cutAngle&&xt*Dt>I.minPx){we=!0;let wt=_.u;wt.prevVP.value.multiplyMatrices(ge,Te),wt.invVP.value.copy(me),wt.scale.value=Dt,wt.maxLen.value=I.maxLen}}let ze=P.enabled||ae;(!ze||!He||N||xe>=I.cutDist||he>=Math.min(I.cutAngle,P.cutAngle))&&(_.histOk=!1),ze?(_.invVP.copy(me),_.histRel.multiplyMatrices(_.histVP,Te)):_.hist&&(_.hist.forEach(Ee=>Ee.dispose()),_.hist=null),!g.enabled&&_.aoA&&(_.aoA.dispose(),_.aoB.dispose(),_.aoA=_.aoB=null),!g.enabled&&_.tmp&&(_.tmp.dispose(),_.tmp=null),_.blur=we,_.taa=ae;let pe=we||P.enabled||g.enabled||ae;I.active=we,P.active=P.enabled,g.active=g.enabled;let et=.4*$.uniforms.maxblur.value*C>=Ce;_.enabled=pe,$.enabled=et,R.useRT=pe||et||!!U,U&&U.jitter(ae),ge.copy(le),Ve.copy(i.position),We.copy(i.quaternion),He=!0,N=!1}function T(){U?U.render():J.render(ve)}function ee({fx:k=!0}={}){if(U){let B=[R.enabled,_.enabled,_.blur,_.taa,$.enabled,P.enabled,g.enabled];try{R.enabled=!1,_.enabled=!0,$.enabled=!0,P.enabled=!1,g.enabled=k,_.blur=!0,_.taa=!0,U.render(!0,0),_.blur=!1,_.taa=!1,g.enabled=!1,P.enabled=k,U.render(!0,1)}finally{[R.enabled,_.enabled,_.blur,_.taa,$.enabled,P.enabled,g.enabled]=B,_.histOk=!1,ke.snap=!0,N=!0}return}let d=[R.enabled,R.useRT,_.enabled,_.blur,$.enabled,P.enabled,g.enabled];try{R.enabled=!1,R.useRT=!0,_.enabled=!0,$.enabled=!0,_.blur=!0,P.enabled=g.enabled=k,J.render(1/60),_.blur=!1,P.enabled=g.enabled=!1,J.render(1/60)}finally{[R.enabled,R.useRT,_.enabled,_.blur,$.enabled,P.enabled,g.enabled]=d,_.histOk=!1,ke.snap=!0,N=!0}}let z=new Float32Array(4);function ce(){return t.readRenderTargetPixels(ke.sA,0,0,1,1,z),{exposure:z[0],lnLum:z[1]}}return{composer:J,dof:$,lens:be,bloom:Be,smaa:fe,setSize:M,update:m,render:T,warm:ee,motion:I,auto:L,trails:P,ao:g,resetMotion(){N=!0},snapExposure(){ke.snap=!0},getExposure:ce,cine:!!U,fx:U?U.fx:null,look:U?U.look:null,grade:U?U.grade:null,lensFrame:U?k=>U.lensFrame(k):()=>{},scrim:U?(k,d,B,W,Z)=>U.scrim(k,d,B,W,Z):()=>{},edge:U?(k,d,B,W)=>U.edge(k,d,B,W):()=>{},setDofHalf:U?k=>U.setDofHalf(k):()=>{},setQuality:U?k=>U.setQuality(k):()=>{},setPostQuality:U?k=>U.setQuality(k):()=>{},getQuality:()=>U?U.level:-1,get toneMerge(){return U?U.toneMerge:!1},set toneMerge(k){U&&(U.toneMerge=k)},get frame(){return U?U.frame:0},set frame(k){U&&(U.frame=k)},gpuTimes:U?()=>U.gpuTimes():()=>null}}var en=`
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
`,nl=new Set;function sl({THREE:e,renderer:t,cam:r,composer:i,scenePass:o,mbPass:c,dof:A,tonePass:w,smaa:F,bloom:x,FS_VERT:I,low:L=!1,hdr:P=g=>g}){let g=e.HalfFloatType,h=e.LinearFilter,G=(te=!0)=>{let Le=new e.WebGLRenderTarget(1,1,{type:g,depthBuffer:!1,minFilter:h,magFilter:h,generateMipmaps:!1});return te?P(Le):Le},J=new _t(null),Ae=(te,Le)=>new e.ShaderMaterial({uniforms:Le,vertexShader:I,fragmentShader:te,depthTest:!1,depthWrite:!1}),R=(te,Le)=>{J.material=te,t.setRenderTarget(Le),J.render(t)},y={flash:0,heat:0,heatAt:null,dirt:0,streak:1,streakAdd:0,bloom:0},E={bloom:.5,threshold:1,knee:.6,streakThr:6,streak:0,streakTint:new e.Color(.86,.92,1),vignette:.3,grain:.04,taaStill:.9,taaMove:.7},Me={expK:1,wr:1,wg:1,wb:1,contrast:1,saturation:1,lift:0,gamma:1,gain:1},_=[{aa:0,div:2,lv:3,streak:!1},{aa:1,div:2,lv:4,streak:!0},{aa:2,div:1,lv:5,streak:!0},{aa:3,div:1,lv:5,streak:!0}],$=[.46,.3,.15,.06,.03],Be=-1,de=_[3],ke=!1,fe=0,be=G(!1),U=!1;A.uniforms.uW={value:1};let le=new e.ShaderMaterial({uniforms:A.uniforms,defines:{...A.materialBokeh.defines},vertexShader:I,depthTest:!1,depthWrite:!1,fragmentShader:_a.fragmentShader.replace("uniform float aspect;","uniform float aspect; uniform float uW;").replace(/gl_FragColor = col \/ 41\.0;\s*gl_FragColor\.a = 1\.0;/,"gl_FragColor = vec4( col.rgb / 41.0, clamp( dofblur.x * 0.4 * uW / 1.5, 0.0, 1.0 ) );")}),ge=new e.ShaderMaterial({uniforms:{tSharp:{value:null},tBlur:{value:null}},vertexShader:I,depthTest:!1,depthWrite:!1,fragmentShader:"uniform sampler2D tSharp, tBlur; varying vec2 vUv; void main(){ vec4 b = texture2D(tBlur, vUv); gl_FragColor = vec4(mix(texture2D(tSharp, vUv).rgb, b.rgb, b.a), 1.); }"}),me=G(),Te=[],Qe=[],ue=[G(),G()];for(let te=0;te<5;te++)Te.push(G()),Qe.push(G());let Ve=Ae(`
    uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThr, uKnee; varying vec2 vUv;
    ${$r}
    vec3 tap(vec2 o){ return san(texture2D(tSrc,vUv+o*uTexel).rgb); }
    float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
    void main(){
      vec3 a=tap(vec2(-1,-1)), b=tap(vec2(1,-1)), c=tap(vec2(-1,1)), e=tap(vec2(1,1));
      float wa=1./(1.+lum(a)), wb=1./(1.+lum(b)), wc=1./(1.+lum(c)), we=1./(1.+lum(e));   // Karis average: no fireflies
      vec3 m=(a*wa+b*wb+c*wc+e*we)/(wa+wb+wc+we);
      float l=lum(m), s=clamp(l-uThr+uKnee,0.,2.*uKnee); s=s*s/(4.*uKnee+1e-5);
      gl_FragColor=vec4(m*max(s,l-uThr)/max(l,1e-4),1.); }`,{tSrc:{value:null},uTexel:{value:new e.Vector2},uThr:{value:1},uKnee:{value:.6}}),We=Ae(`
    uniform sampler2D tSrc; uniform vec2 uDir; varying vec2 vUv;
    void main(){
      vec3 c=texture2D(tSrc,vUv).rgb*.227027;
      c+=(texture2D(tSrc,vUv+uDir*1.3846154).rgb+texture2D(tSrc,vUv-uDir*1.3846154).rgb)*.3162162;
      c+=(texture2D(tSrc,vUv+uDir*3.2307692).rgb+texture2D(tSrc,vUv-uDir*3.2307692).rgb)*.0702703;
      gl_FragColor=vec4(c,1.); }`,{tSrc:{value:null},uDir:{value:new e.Vector2}}),Ce=Ae(`
    uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThr; varying vec2 vUv;
    void main(){
      vec3 c=(texture2D(tSrc,vUv+vec2(-.5,-1.)*uTexel).rgb+texture2D(tSrc,vUv+vec2(.5,-1.)*uTexel).rgb
             +texture2D(tSrc,vUv+vec2(-.5,1.)*uTexel).rgb+texture2D(tSrc,vUv+vec2(.5,1.)*uTexel).rgb)*.25;
      float l=dot(c,vec3(.2126,.7152,.0722));
      gl_FragColor=vec4(c*max(l-uThr,0.)/max(l,1e-4),1.); }`,{tSrc:{value:null},uTexel:{value:new e.Vector2},uThr:{value:6}}),Xe=Ae(`
    uniform sampler2D tSrc; uniform float uStep; uniform float uTx; varying vec2 vUv;
    void main(){ vec3 c=texture2D(tSrc,vUv).rgb; float ws=1.;
      for(int i=1;i<=6;i++){ float w=exp(-float(i)*.42); vec2 o=vec2(float(i)*uStep*uTx,0.);
        c+=(texture2D(tSrc,vUv+o).rgb+texture2D(tSrc,vUv-o).rgb)*w; ws+=2.*w; }
      gl_FragColor=vec4(c/ws,1.); }`,{tSrc:{value:null},uStep:{value:1},uTx:{value:1}});c.mTaa=Ae(`
    uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tHist; uniform mat4 invVP; uniform mat4 histVP; uniform vec2 res;
    uniform float valid, wStill, wMove; varying vec2 vUv;
    vec3 yc(vec3 c){ return vec3(dot(c,vec3(.25,.5,.25)), dot(c,vec3(.5,0.,-.5)), dot(c,vec3(-.25,.5,-.25))); }
    vec3 rgb(vec3 y){ return vec3(y.x+y.y-y.z, y.x+y.z, y.x-y.y-y.z); }
    ${$r}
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
      gl_FragColor=vec4(max((c*wc+h*wh)/(wc+wh),vec3(0.)),1.); }`,{tColor:{value:null},tDepth:{value:null},tHist:{value:null},invVP:{value:null},histVP:{value:null},res:{value:new e.Vector2(1,1)},valid:{value:0},wStill:{value:.9},wMove:{value:.7}}),c.direct=!0;let He=il(e),ve={tDiffuse:{value:null},tExp:{value:null},tB0:{value:Qe[0].texture},tB1:{value:Qe[1].texture},tB2:{value:Qe[2].texture},tB3:{value:Qe[3].texture},tB4:{value:Qe[4].texture},tS:{value:ue[1].texture},tDirt:{value:He},uBw:{value:new e.Vector4},uBw4:{value:0},uBloom:{value:.3},uStreak:{value:0},uSTint:{value:E.streakTint},uFlash:{value:0},uDirt:{value:0},uDial:{value:0},uExpK:{value:1},uWB:{value:new e.Vector3(1,1,1)},uCon:{value:1},uSat:{value:1},uLift:{value:0},uGam:{value:1},uGain:{value:1}},N=`uniform sampler2D tDiffuse, tExp, tB0, tB1, tB2, tB3, tB4, tS, tDirt; uniform vec4 uBw; uniform float uBw4, uBloom, uStreak, uFlash, uDirt; uniform vec3 uSTint;
    uniform float uDial, uExpK, uCon, uSat, uLift, uGam, uGain; uniform vec3 uWB;`,C=`
    ${$r}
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
      return o; }`;w.mTone=Ae(`
    ${N}
    varying vec2 vUv;
    ${en}
    ${C}
    void main(){ gl_FragColor=vec4(toneAt(vUv),1.); }`,ve);let M={tDiffuse:{value:null},res:{value:new e.Vector2(1,1)},time:{value:0},grain:{value:E.grain},vig:{value:E.vignette},heat:{value:0},heatAt:{value:new e.Vector2(.5,.5)},heatLocal:{value:0},fxaa:{value:0},scrim:{value:new e.Vector4(.5,.5,1,1)},scrimK:{value:0},edgeC:{value:new e.Vector3},edgeK:{value:0},edgeH:{value:.3},edgeG:{value:0}},m="uniform vec4 scrim; uniform vec3 edgeC; uniform float time, grain, vig, scrimK, edgeK, edgeH, edgeG;",T=`
    float vh(vec2 p){ return cH12(p*1.17+.31); }
    vec3 lensFinish(vec3 col){
      vec2 c=vUv-.5; float r2=dot(c,c);
      col*=mix(1.,smoothstep(.75,.12,r2*1.6),vig);
      if(scrimK>0.){ vec2 q=(vUv-scrim.xy)/scrim.zw; col*=1.-scrimK*exp(-dot(q,q)); } // a printer's burn under the copy, never a box
      float ey=vUv.y/edgeH;
      col+=edgeG*vec3(1.,.6,.32)*exp(-(ey-.8)*(ey-.8)*2.5);                   // warm haze rising off the bottom of the frame, just above the fade
      col=clamp(cineGrain(col,gl_FragCoord.xy,time,grain),0.,1.);
      if(edgeK>0.){ float m=1.-smoothstep(0.,1.,ey); col=mix(col,edgeC,edgeK*m*m*(3.-2.*m)); } // after the grain: the last rows are the next section's colour exactly
      return col; }`,ee=Ae(`
    uniform sampler2D tDiffuse; uniform vec2 res, heatAt; uniform float heat, heatLocal, fxaa; ${m} varying vec2 vUv;
    ${en}
    ${T}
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
      gl_FragColor=vec4(lensFinish(col),1.); }`,M),z=new URLSearchParams(location.search).get("tonemerge")!=="0";w.mMerge=Ae(`
    ${N} ${m} varying vec2 vUv;
    ${en}
    ${C}
    ${T}
    void main(){ gl_FragColor=vec4(lensFinish(toneAt(vUv)),1.); }`,Object.assign({},M,ve)),w.merge=!1;let ce=1,k=1,d=1,B=1;function W(){ce=i.renderTarget1.width,k=i.renderTarget1.height,M.res.value.set(ce,k),d=Math.max(1,ce>>de.div),B=Math.max(1,k>>de.div),be.setSize(Math.max(1,ce>>1),Math.max(1,k>>1)),me.setSize(d,B),Ve.uniforms.uTexel.value.set(.5*(1<<de.div)/ce,.5*(1<<de.div)/k);let te=d,Le=B;for(let n=0;n<5;n++){let u=Math.max(1,n?te>>1:te),O=Math.max(1,n?Le>>1:Le);Te[n].setSize(u,O),Qe[n].setSize(u,O),te=u,Le=O}let tt=Math.max(1,d>>1),ot=Math.max(1,B>>2);ue[0].setSize(tt,ot),ue[1].setSize(tt,ot),Ce.uniforms.uTexel.value.set(1/d,1/B);let $e=0;for(let n=0;n<de.lv;n++)$e+=$[n];let Ze=n=>n<de.lv?$[n]/$e:0;ve.uBw.value.set(Ze(0),Ze(1),Ze(2),Ze(3)),ve.uBw4.value=Ze(4),c.histOk=!1}function Z(te){ke=!0,te=Math.max(0,Math.min(3,Math.round(+te||0))),te!==Be&&(Be=te,de=_[te],Mt.level=te,W(),de.aa!==3&&c.hist&&(c.hist.forEach(Le=>Le.dispose()),c.hist=null,c.histOk=!1))}let j=t.getContext(),ae=j.getExtension&&j.getExtension("EXT_disjoint_timer_query_webgl2"),we={},xe=[],he=!1,ze=te=>{if(!he||!ae)return null;let Le=j.createQuery();return j.beginQuery(ae.TIME_ELAPSED_EXT,Le),[te,Le]},pe=te=>{te&&(j.endQuery(ae.TIME_ELAPSED_EXT),xe.push(te))};function et(){if(!ae||!xe.length)return;let te=j.getParameter(ae.GPU_DISJOINT_EXT);for(let Le=xe.length-1;Le>=0;Le--){let[tt,ot]=xe[Le];if(j.getQueryParameter(ot,j.QUERY_RESULT_AVAILABLE)){if(!te){let $e=j.getQueryParameter(ot,j.QUERY_RESULT)/1e6;we[tt]=we[tt]==null?$e:we[tt]*.9+$e*.1}j.deleteQuery(ot),xe.splice(Le,1)}}}let Ee=()=>i.renderTarget1,lt=()=>i.renderTarget2,xt=te=>te===Ee().texture?lt():Ee(),Dt={texture:null},wt=(te,Le)=>{let tt=1,ot=0;for(;te>0;)tt/=Le,ot+=tt*(te%Le),te=Math.floor(te/Le);return ot};function Vt(te){if(!te){o.jx=o.jy=0;return}let Le=fe%8+1;o.jx=wt(Le,2)-.5,o.jy=wt(Le,3)-.5}function Gt(te=!1,Le=0){Be<0&&(Z(L?1:3),ke=!1),fe++,et();let tt=t,ot=te?Le?{aa:1,lv:5,streak:!0}:{aa:2,lv:5,streak:!0}:de,$e=ze("scene");o.enabled&&(o.useRT=!0,o.render(tt)),pe($e);let Ze=o.rt.texture;if($e=ze("hdrfx"),c.enabled){let oe=c.mTaa.uniforms;oe.wStill.value=E.taaStill,oe.wMove.value=E.taaMove,c.render(tt,Ee()),Ze=c.outTex||Ee().texture}if(pe($e),$e=ze("dof"),A.enabled){let oe=A.uniforms,q=xt(Ze);oe.tColor.value=Ze,oe.tDepth.value=o.rt.depthTexture,oe.nearClip.value=r.near,oe.farClip.value=r.far,(U||te)&&(oe.uW.value=ce,R(le,be),ge.uniforms.tSharp.value=Ze,ge.uniforms.tBlur.value=be.texture,R(ge,q)),(!U||te)&&(tt.setRenderTarget(q),A.fsQuad.render(tt)),Ze=q.texture}pe($e),$e=ze("bloom"),Ve.uniforms.tSrc.value=Ze,Ve.uniforms.uThr.value=E.threshold,Ve.uniforms.uKnee.value=E.knee,R(Ve,me);for(let oe=0;oe<ot.lv;oe++){let q=Te[oe].width,Q=Te[oe].height;We.uniforms.tSrc.value=oe?Qe[oe-1].texture:me.texture,We.uniforms.uDir.value.set(1/q,0),R(We,Te[oe]),We.uniforms.tSrc.value=Te[oe].texture,We.uniforms.uDir.value.set(0,1/Q),R(We,Qe[oe])}let n=E.streak+y.streakAdd,u=ot.streak&&(te||y.streak>0&&n>0);if(u){Ce.uniforms.tSrc.value=me.texture,Ce.uniforms.uThr.value=Math.max(0,E.streakThr-E.threshold),R(Ce,ue[1]);let oe=1/ue[0].width;Xe.uniforms.uTx.value=oe,Xe.uniforms.tSrc.value=ue[1].texture,Xe.uniforms.uStep.value=1,R(Xe,ue[0]),Xe.uniforms.tSrc.value=ue[0].texture,Xe.uniforms.uStep.value=4,R(Xe,ue[1]),Xe.uniforms.tSrc.value=ue[1].texture,Xe.uniforms.uStep.value=16,R(Xe,ue[0]),ve.tS.value=ue[0].texture}pe($e);let O=te?.5:Math.max(0,y.heat),b=z&&!te&&O<=0&&(ot.aa===0||ot.aa===3);M.time.value=Mt.time,M.fxaa.value=ot.aa===1?1:0,M.grain.value=E.grain,M.vig.value=E.vignette,M.heat.value=O,y.heatAt?(M.heatAt.value.set(y.heatAt[0],y.heatAt[1]),M.heatLocal.value=1):M.heatLocal.value=0,$e=ze("tone");let v=x.strength;ve.uBloom.value=E.bloom*v*(1+y.bloom),ve.uStreak.value=u?n*y.streak:0,ve.uFlash.value=te?.5:Math.min(1,Math.max(0,y.flash)),ve.uDirt.value=te?1:Math.max(0,y.dirt);let X=Me,p=X.expK!==1||X.wr!==1||X.wg!==1||X.wb!==1||X.contrast!==1||X.saturation!==1||X.lift!==0||X.gamma!==1||X.gain!==1;ve.uDial.value=p?1:0,p&&(ve.uExpK.value=X.expK,ve.uWB.value.set(X.wr,X.wg,X.wb),ve.uCon.value=X.contrast,ve.uSat.value=X.saturation,ve.uLift.value=X.lift,ve.uGam.value=1/Math.max(.05,X.gamma),ve.uGain.value=X.gain),w.merge=b;let Y=xt(Ze);if(Dt.texture=Ze,w.render(tt,Y,Dt),Ze=Y.texture,pe($e),!b){if($e=ze("aa"),ot.aa===2){let oe=xt(Ze);F.renderToScreen=!1,F.render(tt,oe,Y),Ze=oe.texture}pe($e),$e=ze("lens"),M.tDiffuse.value=Ze,R(ee,null),te&&R(w.mMerge,null),pe($e)}}let Mt={fx:y,look:E,grade:Me,level:Be,time:0,taaOn:()=>Be<0?!L:de.aa===3,get toneMerge(){return z},set toneMerge(te){z=!!te},get frame(){return fe},set frame(te){fe=te|0},jitter:Vt,render:Gt,setSize:W,setQuality:Z,setDofHalf(te){U=!!te},profile(te=!0){return he=!!te&&!!ae,he},scrim(te,Le,tt,ot,$e){M.scrim.value.set(te,Le,Math.max(.001,tt),Math.max(.001,ot)),M.scrimK.value=Math.max(0,$e)},edge(te,Le,tt,ot){M.edgeK.value=Math.max(0,Math.min(1,te)),M.edgeC.value.set(Le[0],Le[1],Le[2]),M.edgeH.value=Math.max(.05,tt),M.edgeG.value=Math.max(0,ot)},lensFrame({entry:te=-1,gR:Le=-1,plume:tt=null}={}){let ot=(Y,oe,q)=>{let Q=Math.min(1,Math.max(0,(q-Y)/(oe-Y)));return Q*Q*(3-2*Q)},$e=(Y,oe,q)=>Math.exp(-(((Y-oe)/q)**2)),Ze=te>0&&te<1?1:0,n=te,u=Ze*.9*ot(.05,.22,n)*(1-ot(.42,.62,n)),O=Ze*.85*$e(n,.3,.045),b=Ze*.7*ot(.16,.3,n)*(1-ot(.3,.52,n)),v=Ze*.6*ot(.1,.3,n)*(1-ot(.3,.55,n)),X=Le>=.78?ot(.79,.83,Le):0,p=Le>=.78?.25*$e(Le,.835,.012):0;y.heat=Math.max(u,tt?.55*X:0),y.heatAt=u>=.55*X||!tt?null:[tt[0],tt[1]],y.flash=Math.max(O,p),y.dirt=Math.max(b,.45*X),y.bloom=Math.max(v,.25*X),y.streak=1+.3*X,y.streakAdd=.3*X},gpuTimes(){he=!!ae;let te={},Le=0;for(let tt in we)te[tt]=+we[tt].toFixed(3),Le+=we[tt];return te.total=+Le.toFixed(3),te.supported=!!ae,te}};return W(),nl.add(Mt),Mt}function il(e){if(typeof document>"u")return null;let t=document.createElement("canvas");t.width=512,t.height=288;let r=t.getContext("2d"),i=7,o=()=>(i=i*16807%2147483647)/2147483647;r.fillStyle="#000",r.fillRect(0,0,512,288),r.globalCompositeOperation="lighter";for(let A=0;A<90;A++){let w=o()*512,F=o()*288,x=3+o()*o()*46,I=.03+o()*.09,L=r.createRadialGradient(w,F,0,w,F,x);L.addColorStop(0,`rgba(255,238,214,${I})`),L.addColorStop(.6,`rgba(255,232,206,${I*.45})`),L.addColorStop(1,"rgba(0,0,0,0)"),r.fillStyle=L,r.beginPath(),r.arc(w,F,x,0,6.2832),r.fill()}r.lineWidth=2;for(let A=0;A<7;A++){let w=o()*512,F=o()*288,x=14+o()*30,I=.05+o()*.05;r.strokeStyle=`rgba(255,236,220,${I})`,r.beginPath();for(let L=0;L<=6;L++){let P=L/6*6.2832+.3;r[L?"lineTo":"moveTo"](w+x*Math.cos(P),F+x*Math.sin(P))}r.stroke()}let c=new e.CanvasTexture(t);return c.colorSpace=e.NoColorSpace,c}var Wo=7e3,ll=[-1,.22,-.55];function Ca(e,t,r){let i=e*Math.PI/180,o=t*Math.PI/180;return new r(Math.cos(o)*Math.cos(i),Math.sin(o),-Math.cos(o)*Math.sin(i))}function cl(e,t,r){let i=e.Vector3,o=Ca(266.40499,-28.93617,i),c=Ca(192.85948,27.12825,i),A=new i().crossVectors(c,o),w=t.clone().normalize(),F=r.clone().sub(w.clone().multiplyScalar(r.dot(w))).normalize(),x=new i().crossVectors(F,w),I=new e.Matrix4().makeBasis(o,A,c),P=new e.Matrix4().makeBasis(w,x,F).multiply(I.transpose());return new e.Quaternion().setFromRotationMatrix(P)}function ul(e){let t=e.Vector3,r=new t(...ll).normalize(),i=new t(0,1,0).addScaledVector(r,-r.y).normalize(),o=new t().crossVectors(r,i).normalize(),c=30*Math.PI/180,A=72*Math.PI/180,w=o.clone().multiplyScalar(Math.cos(c)).addScaledVector(i,Math.sin(c)),F=new t().crossVectors(r,w).normalize(),x=r.clone().multiplyScalar(Math.cos(A)).addScaledVector(w,Math.sin(A));return cl(e,x,F)}var fl=`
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
}`,hl=`
uniform float uGain; varying vec3 vCol; varying float vI;
void main(){
  float d = length(gl_PointCoord - 0.5) * 2.;
  float core = 1. - smoothstep(0., 1., d);     // round falloff (same curve as before, written with ordered edges)
  float a = core * core;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vCol * vI * a * uGain, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,dl="varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",ml=`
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
}`,vl=fl.replace("gl_PointSize = s * uPx;","float ps = s * uPx, pw = max(ps, 2.2); vI *= (ps * ps) / (pw * pw) * 1.25; gl_PointSize = pw;"),pl=hl.replace(`float core = 1. - smoothstep(0., 1., d);     // round falloff (same curve as before, written with ordered edges)
  float a = core * core;`,"float a = exp(-d * d * 4.5);"),gl=`
attribute float aI; uniform float uPx; varying float vI;
void main(){ vI = aI; gl_PointSize = 2.0 * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,xl=`
varying float vI;
void main(){ float d = length(gl_PointCoord - 0.5) * 2.; float a = exp(-d * d * 3.); if (a < 0.01) discard;
  gl_FragColor = vec4(vec3(1., 0.93, 0.86) * vI * a, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;async function Ms({THREE:e,scene:t,starsUrl:r,milkyUrl:i,rotation:o=null,milkyWay:c=!0,milkyWayIntensity:A=.3,starGain:w=1,pixelRatio:F=null}={}){A*=1.7;let I=e.Vector3,L=new e.Group;L.name="sky",L.frustumCulled=!1,o&&o.isQuaternion?L.quaternion.copy(o):o&&o.isEuler?L.setRotationFromEuler(o):Array.isArray(o)?L.rotation.set(o[0],o[1],o[2]):L.quaternion.copy(ul(e));let P=await(await fetch(r)).arrayBuffer(),g=new Float32Array(P),h=g.length/5,G=new Float32Array(h*3),J=new Float32Array(h),Ae=new Float32Array(h);for(let $=0;$<h;$++)G[$*3]=g[$*5]*Wo,G[$*3+1]=g[$*5+1]*Wo,G[$*3+2]=g[$*5+2]*Wo,J[$]=g[$*5+3],Ae[$]=g[$*5+4];let R=new e.BufferGeometry;R.setAttribute("position",new e.BufferAttribute(G,3)),R.setAttribute("aMag",new e.BufferAttribute(J,1)),R.setAttribute("aBV",new e.BufferAttribute(Ae,1));let y=new e.ShaderMaterial({vertexShader:vl,fragmentShader:pl,uniforms:{uPx:{value:F||Math.min(window.devicePixelRatio||1,2)},uGain:{value:w}},transparent:!0,blending:e.AdditiveBlending,depthWrite:!1,depthTest:!0,fog:!1}),E=new e.Points(R,y);E.frustumCulled=!1,E.renderOrder=-9,E.name="sky-stars",L.add(E);{let $=Ca(192.85948,27.12825,I),Be=26e3,de=new Float32Array(Be*3),ke=new Float32Array(Be),fe=new I,be=99,U=()=>(be=be*16807%2147483647)/2147483647;for(let me=0,Te=0;me<Be;Te++){fe.set(U()*2-1,U()*2-1,U()*2-1);let Qe=fe.length();if(Qe>1||Qe<.05)continue;fe.divideScalar(Qe);let ue=Math.abs(fe.dot($));U()>.12+.88*Math.exp(-ue*ue/.02)||(de[me*3]=fe.x*Wo*.995,de[me*3+1]=fe.y*Wo*.995,de[me*3+2]=fe.z*Wo*.995,ke[me]=.035+.11*Math.pow(U(),3),me++)}let le=new e.BufferGeometry;le.setAttribute("position",new e.BufferAttribute(de,3)),le.setAttribute("aI",new e.BufferAttribute(ke,1));let ge=new e.Points(le,new e.ShaderMaterial({vertexShader:gl,fragmentShader:xl,uniforms:{uPx:y.uniforms.uPx},transparent:!0,blending:e.AdditiveBlending,depthWrite:!1,depthTest:!0,fog:!1}));ge.frustumCulled=!1,ge.renderOrder=-9,ge.name="sky-starhaze",L.add(ge)}let Me=null;if(c){let $=await So(e,i,{flipY:!0}).catch(()=>null);if($){$.colorSpace=e.SRGBColorSpace,$.anisotropy=4,$.wrapS=e.RepeatWrapping;let Be=Ca(192.85948,27.12825,I),de=Ca(266.40499,-28.93617,I),ke=new I().crossVectors(Be,de),fe=new e.ShaderMaterial({vertexShader:dl,fragmentShader:ml,side:e.BackSide,uniforms:{map:{value:$},gc:{value:de},gy:{value:ke},ngp:{value:Be},uInt:{value:A},uSat:{value:.8},uTexel:{value:new e.Vector2(1/$.image.width,1/$.image.height)}},depthWrite:!1,depthTest:!1,fog:!1});Me=new e.Mesh(new e.SphereGeometry(Wo*.99,64,32),fe),Me.frustumCulled=!1,Me.renderOrder=-10,Me.name="sky-milkyway",L.add(Me)}}return t.add(L),{group:L,stars:E,milkyWay:Me,update:$=>{L.position.copy($)},starCount:h,starMaterial:y}}var bl=`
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
`,Ss=`
float ah(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
float ah3(vec3 p){ p = fract(p * 0.3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float an(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(ah(i), ah(i + vec2(1, 0)), f.x), mix(ah(i + vec2(0, 1)), ah(i + vec2(1, 1)), f.x), f.y); }
// fbm with each octave faded to its mean as it nears the pixel footprint (fw = footprint in units of the base octave): no shimmer
float afbm(vec2 p, float fw){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ float k = 1. - smoothstep(.25, .6, fw); v += a * mix(.5, an(p), k); p = p * 2.03 + 17.1; fw *= 2.03; a *= .5; } return v; }
`,wl=`
const vec2 JC = vec2(6000., 6500.); const float JR = 22500.;
const vec2 JA = vec2(-14900., -1600.); const vec2 JAX = vec2(0.992, 0.123);   // delta apex at the inlet, fan axis toward the colony
float rimCrest(float az){ return 640. + 160. * sin(az * 3. + 1.) + 90. * sin(az * 7. + 2.3) - 520. * exp(-((az + 2.77) / 0.09) * ((az + 2.77) / 0.09)); }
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
  for (int s = 0; s < 2; s++){
    float sc = s == 0 ? 2600. : 650.; vec2 g = p / sc, gi = floor(g), gf = fract(g);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){
      vec2 o = vec2(i, j), rn2 = vec2(ah(gi + o), ah(gi + o + 7.3));
      float rad = 0.08 + 0.22 * pow(ah(gi + o + 3.1), 2.), on = step(s == 0 ? 0.82 : 0.7, ah(gi + o + 11.7));
      float d = length(o + rn2 * 0.6 + 0.2 - gf) / rad;
      h += on * sc * rad * 0.07 * ((d < 1. ? (d * d - 1.) : 0.) + 0.25 * exp(-((d - 1.) / 0.18) * ((d - 1.) / 0.18))) * (1. - smoothstep(0.3, 0.9, fw / sc * 4.));
    }
  }
  // colour: plains butterscotch fines, darker crater floor + dark sand, pale layered delta, bright bedrock on the rim
  vec3 fines = vec3(.62, .38, .22), floorC = vec3(.40, .27, .19), sand = vec3(.17, .12, .10), deltaC = vec3(.70, .50, .34), bed = vec3(.68, .52, .40);
  alb = rn < 0.97 ? floorC : fines;
  alb = mix(alb, fines, smoothstep(0.84, 1.0, rn) * 0.7);
  alb = mix(alb, sand, smoothstep(0.58, 0.78, afbm(p / 2300. + 9., fw / 2300.)) * 0.7 * (1. - fan));
  alb = mix(alb, deltaC * (0.85 + 0.3 * fingers), fan * 0.85);
  alb = mix(alb, bed, smoothstep(0.88, 1.0, rn) * (1. - smoothstep(1.0, 1.08, rn)) * 0.55);
  alb *= 0.82 + 0.36 * n2;
  return h;
}`,yl="varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",tn=`
${Ss}
${bl}
${wl}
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
}`,Ml=`
uniform vec3 uSun, uOrigin; uniform float uK, uNight, uT, uAmb, uFogN, uFogF;
varying vec3 vW;
${tn}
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
}`,Sl="varying vec2 vS; void main(){ vS = position.xy; gl_Position = vec4(position.xy, 0., 1.); }",Al=`
uniform float uE, uT, uAsp, uFlow; uniform vec3 uSky, uLit; uniform vec2 uSunS;
varying vec2 vS;
${Ss}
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
}`;function As({THREE:e,origin:t=new e.Vector3(0,-6e3,0)}={}){let r=e.MathUtils.smoothstep,i=y=>Math.min(1,Math.max(0,y)),o={uSun:{value:new e.Vector3(-.9,.33,-.2).normalize()},uOrigin:{value:t.clone()},uK:{value:1},uNight:{value:0},uT:{value:0},uAmb:{value:1},uFogN:{value:500},uFogF:{value:4200}},c=new e.Mesh(new e.SphereGeometry(6e3,64,32),new e.ShaderMaterial({vertexShader:yl,fragmentShader:Ml,uniforms:o,side:e.BackSide,depthWrite:!1,depthTest:!1,fog:!1}));c.frustumCulled=!1,c.renderOrder=-20,c.visible=!1,c.name="mars-air-dome";let A={uE:{value:0},uT:{value:0},uAsp:{value:1},uFlow:{value:0},uSky:{value:new e.Color(.9,.6,.38)},uLit:{value:new e.Color(1.2,.8,.5)},uSunS:{value:new e.Vector2(-1,.4)}},w=new e.BufferGeometry;w.setAttribute("position",new e.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let F=new e.Mesh(w,new e.ShaderMaterial({vertexShader:Sl,fragmentShader:Al,uniforms:A,transparent:!0,depthWrite:!1,depthTest:!1,fog:!1,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor}));F.frustumCulled=!1,F.renderOrder=999,F.visible=!1,F.name="mars-air-veil";let x=new e.Color,I=(y,E,Me,_)=>{let $=Me.y,Be=E.x*Me.x+E.y*Me.y+E.z*Me.z,de=Math.max(E.y,0),ke=Math.max(Be,0),fe=r($,-.1,.12),be=r($,-.32,0),U=r(Math.pow(de,.42),0,1);y.setRGB(.9+(.34-.9)*U,.62+(.205-.62)*U,.4+(.13-.4)*U);let le=.68+.55*ke**4+.4*ke**30;le*=.38+.62*r(Be,-.7,.7)+(1-(.38+.62*r(Be,-.7,.7)))*r($,.08,.45),le*=.11*be+(1-.11*be)*fe,le*=.75+.25*r($,-.3,.6),y.multiplyScalar(le);let ge=(ke**90*2.2+ke**16*.45+ke**5*.08)*be*(.95+(.3-.95)*fe);y.r+=.3*ge+.0022,y.g+=.5*ge+.0028,y.b+=.98*ge+.0055;let me=Math.pow(_,2.6)+(Math.pow(_,.6)-Math.pow(_,2.6))*Math.exp(-de*7);return y.multiplyScalar(me),y},L=new e.Vector3,P=new e.Vector3,g=new e.Vector3,h=(y,E=o.uSun.value,Me=o.uK.value,_=null)=>{y.setRGB(0,0,0);let $=0;for(let Be=0;Be<8;Be++){let de=Be/8*Math.PI*2;L.set(Math.cos(de),.03,Math.sin(de)).normalize();let ke=_?1+Math.max(0,L.x*_.x+L.z*_.z)*2:1;I(x,L,E,Me),y.r+=x.r*ke,y.g+=x.g*ke,y.b+=x.b*ke,$+=ke}return y.multiplyScalar(1/$)},G=y=>(L.set(0,1,0),I(y,L,o.uSun.value,1),h(x),y.lerp(x,.5)),J={e:0,flow:0,prevE:0};function Ae(y,E={}){y=i(y);let{inCol:Me=!1,cam:_=null,t:$=0,dt:Be=0,alt:de=0,fog:ke=null,sunDir:fe=null,night:be=0}=E;if(J.flow+=(Be||0)*.12+Math.abs(y-J.prevE)*4,J.prevE=y,J.e=y,A.uE.value=y,A.uT.value=$,A.uFlow.value=J.flow,_&&(A.uAsp.value=_.aspect||1),F.visible=y>.005&&y<.7,fe&&o.uSun.value.copy(fe).normalize(),o.uNight.value=be,o.uT.value=$,o.uK.value=Me?.35+.65*r(y,.3,.52):0,o.uAmb.value=1-.85*be,c.visible=!!Me,_&&Me&&(c.position.copy(_.position),c.updateMatrixWorld()),h(A.uSky.value,o.uSun.value,1),A.uSky.value.lerp(x.setRGB(.55,.22,.12),1-r(y,.22,.4)),A.uLit.value.copy(A.uSky.value).multiplyScalar(1.9),_&&(P.copy(o.uSun.value).transformDirection(_.matrixWorldInverse),A.uSunS.value.set(P.x,P.y).normalize()),ke&&Me){_&&_.getWorldDirection(g),h(ke.color,o.uSun.value,o.uK.value,_?g:null);let U=Math.max(0,de),le=r(y,.45,1);ke.near=500+U*1.5*(1-le*.5),ke.far=Math.max(4200,(4200+U*6)*(.55+.45*le)),o.uFogN.value=ke.near,o.uFogF.value=ke.far}}return{dome:c,veil:F,entry:Ae,roots:()=>[F,c],hemi:G,horizon:h,skyAt:I,state:J,uniforms:{dome:o,veil:A}}}var Da=`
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
`,er=`
varying vec3 vP; varying vec2 vUv; varying vec3 vV;
void main(){
  vP = position; vUv = uv;
  mat3 M = mat3(modelMatrix); vec4 w = modelMatrix * vec4(position, 1.);
  vV = transpose(M) * (cameraPosition - w.xyz);           // view vector in object space (meshes only rotate)
  gl_Position = projectionMatrix * viewMatrix * w;
}`,Cl=`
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
}`,Dl=`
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
}`,zl=`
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
}`,Pl=`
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
}`,Ll=`
varying vec3 vN; varying vec3 vO;
void main(){ vN = normal; vO = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,kl=`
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
}`,Fl=`
varying vec3 vW;
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,Cs=`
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
}`;function Ds({THREE:e,scene:t,renderer:r,toSun:i,EARTH:o,MOON:c,MARS:A,files:w}){let L=Math.min(8,r.capabilities.getMaxAnisotropy()),P=[],g={moon:[],mars:[]},h={},G=(T,ee,z,ce)=>{let k=new e.DataTexture(new Uint8Array([T,ee,z,255]),1,1);return k.colorSpace=ce?e.SRGBColorSpace:e.NoColorSpace,k.needsUpdate=!0,k},J=(T,ee)=>So(e,T,{flipY:!0,colorSpace:ee?e.SRGBColorSpace:e.NoColorSpace}).then(z=>(z.anisotropy=L,z.wrapS=e.RepeatWrapping,z.needsUpdate=!0,z),()=>null),Ae=T=>{if(T&&r&&r.initTexture)try{r.initTexture(T)}catch{}},R=(T,ee,z,ce)=>{let k={value:z},d=w[T];if(!d)return k;let B=W=>{W&&(Ae(W),k.value=W)};return ce?g[ce].push(()=>J(d,ee).then(W=>({t:W,swap:B}))):P.push(J(d,ee).then(B)),k},y=()=>new Promise(T=>typeof requestAnimationFrame=="function"?requestAnimationFrame(()=>T()):setTimeout(T,0));function E(T){return h[T]?h[T]:h[T]=Promise.all(g[T].map(ee=>ee())).then(async ee=>{for(let{t:z,swap:ce}of ee)z&&(ce(z),await y())})}let Me=()=>({value:new e.Vector3().copy(i)}),_={tMap:R("earth",!0,G(10,30,70,!0)),tSpec:R("earthSpec",!1,G(255,255,255)),tNorm:R("earthNorm",!1,G(128,128,255)),tLights:R("earthLights",!1,G(0,0,0)),tClouds:R("clouds",!1,G(0,0,0)),uSun:Me(),uGrow:{value:.03},uCloudOff:{value:0},uCloudH:{value:.0085},uSunI:{value:3.3}},$=new e.Mesh(new e.SphereGeometry(10,192,96),new e.ShaderMaterial({vertexShader:er,fragmentShader:Cl,uniforms:_}));$.position.copy(o),t.add($);let Be={tClouds:_.tClouds,tLights:_.tLights,uSun:Me(),uSunI:_.uSunI,uHole:{value:new e.Vector4(0,1,0,0)}},de=new e.Mesh(new e.SphereGeometry(10*1.0085,160,80),new e.ShaderMaterial({vertexShader:er,fragmentShader:Dl,uniforms:Be,transparent:!0,depthWrite:!1}));de.position.copy(o),de.renderOrder=1,t.add(de);let ke={tMap:R("moon",!0,G(150,150,150,!0),"moon"),tNorm:R("moonNorm",!1,G(128,128,255),"moon"),uSun:Me(),uSunI:{value:3.3},uAlbedo:{value:.3},uRelief:{value:1.35}},fe=new e.Mesh(new e.SphereGeometry(2.7,128,64),new e.ShaderMaterial({vertexShader:er,fragmentShader:zl,uniforms:ke}));fe.position.copy(c),t.add(fe);let be={tMap:R("mars",!0,G(150,70,40,!0),"mars"),tNorm:R("marsNorm",!1,G(128,128,255),"mars"),uSun:Me(),uSunI:{value:2.2},uRelief:{value:1.25},uDomes:{value:1}};be.uBump={value:11},be.uR={value:6};let U=new e.Mesh(new e.SphereGeometry(6*1.015,192,96),new e.ShaderMaterial({vertexShader:er,fragmentShader:Pl,uniforms:be,transparent:!0,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor}));U.position.copy(A),t.add(U),U.renderOrder=1;let le=null;{let T=new e.IcosahedronGeometry(1,4),ee=T.attributes.position,z=new e.Vector3,ce=(ze,pe,et)=>{let Ee=Math.sin(ze*12.9898+pe*78.233+et*37.719)*43758.5453;return Ee-Math.floor(Ee)};for(let ze=0;ze<ee.count;ze++){z.fromBufferAttribute(ee,ze);let pe=1+.1*Math.sin(z.x*3.1+1)*Math.cos(z.y*2.3)+.06*Math.sin(z.z*5.3+z.x*2);pe-=.22*Math.exp(-z.distanceToSquared({x:.85,y:.25,z:.46})/.09),pe-=.05*ce(Math.round(z.x*6),Math.round(z.y*6),Math.round(z.z*6)),z.multiplyScalar(pe),z.x*=1.25,z.z*=.88,ee.setXYZ(ze,z.x,z.y,z.z)}T.computeVertexNormals();let k={uSun:{value:new e.Vector3(1,0,0)},uSunI:be.uSunI,uA:{value:1}};le=new e.Mesh(T,new e.ShaderMaterial({vertexShader:Ll,fragmentShader:kl,uniforms:k,transparent:!0,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor})),le.frustumCulled=!1,le.renderOrder=1,le.matrixAutoUpdate=!1,U.add(le);let d=new e.Vector3(30,10,38).normalize(),B=new e.Vector3(0,1,0).addScaledVector(d,-d.y).normalize(),W=new e.Vector3().crossVectors(B,d),Z=B.clone().multiplyScalar(.85).addScaledVector(W,.55).normalize(),j=new e.Quaternion,ae=new e.Vector3,we=new e.Vector3,xe=new e.Euler,he=new e.Quaternion;le.alpha=1,le.size=.12,le.orbit=1.75*6,le.phase=null,le.onBeforeRender=(ze,pe,et)=>{let Ee=le.phase??.3+.18*Math.sin(ge*.011);we.copy(Z).multiplyScalar(Math.cos(Ee)).addScaledVector(d,Math.sin(Ee)).multiplyScalar(le.orbit).add(U.position),xe.set(.3,ge*.05,.2),j.setFromEuler(xe),le.matrixWorld.compose(we,j,ae.setScalar(le.size)),he.copy(j).invert(),k.uSun.value.copy(be.uSun.value).applyQuaternion(U.quaternion).applyQuaternion(he);let lt=et.position.distanceTo(U.position);k.uA.value=le.alpha*e.MathUtils.smoothstep(lt,13,20)}}let ge=0,me=(T,ee,z)=>{let ce={uCenter:{value:T.clone()},uSun:{value:new e.Vector3().copy(i)},uRp:{value:ee},uRa:{value:ee*z.top},uBetaR:{value:new e.Vector3(...z.bR).divideScalar(ee)},uBetaM:{value:new e.Vector3(...z.bM).divideScalar(ee)},uBetaMe:{value:new e.Vector3(...z.bMe).divideScalar(ee)},uG:{value:new e.Vector3(...z.g)},uSunCol:{value:new e.Vector3(...z.sun)},uHr:{value:z.Hr*ee},uHm:{value:z.Hm*ee},uK:{value:z.k}},k=new e.Mesh(new e.SphereGeometry(ee*z.top,128,64),new e.ShaderMaterial({vertexShader:Fl,fragmentShader:z.frag||Cs,uniforms:ce,transparent:!0,depthWrite:!1,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor}));return k.position.copy(T),k.renderOrder=2,t.add(k),k},Te=me(o,10,{top:1.1,Hr:.0085,Hm:.0034,bR:[8,19,48],bM:[24,24,24],bMe:[27,27,27],g:[.8,.8,.8],sun:[1,.97,.92],k:15}),Qe=me(A,6,{top:1.07,Hr:.0075,Hm:.012,bR:[3,7,18],bM:[5,3.4,1.8],bMe:[6,5,4.4],g:[.55,.72,.9],sun:[1,.95,.88],k:12,frag:Cs.replace("clamp(1. - tr, 0., 1.) * 0.85","clamp(1. - tr, 0., 1.) * 0.25")}),ue=[Te,Qe],Ve=new e.Quaternion,We=new e.Vector3,Ce=(T,ee)=>{Ve.copy(T.quaternion).invert(),ee.value.copy(i).applyQuaternion(Ve)},Xe=.012,He=.0158,ve=new e.Quaternion,N=new e.Vector3;function C({t:T=0,intro:ee=1,camPos:z,spin:ce=0,hole:k}={}){if($.rotation.y=ce+T*Xe,de.rotation.y=ce+T*He,k&&(de.updateMatrixWorld(),ve.copy(de.quaternion).invert(),N.copy(k).applyQuaternion(ve),Be.uHole.value.set(N.x,N.y,N.z,1)),fe.rotation.y=T*.01,U.rotation.y=T*.02,ge=T,Ce($,_.uSun),Ce(de,Be.uSun),Ce(fe,ke.uSun),Ce(U,be.uSun),_.uCloudOff.value=($.rotation.y-de.rotation.y)/(2*Math.PI),_.uGrow.value=.03+.97*ee,z)for(let d of ue){let W=We.copy(z).sub(d.position).length()<d.material.uniforms.uRa.value*1.002?e.BackSide:e.FrontSide;d.material.side!==W&&(d.material.side=W,d.material.needsUpdate=!0)}}let M=null;return M=As({THREE:e}),t.add(M.dome,M.veil),{earth:$,moon:fe,mars:U,clouds:de,earthAtmo:Te,marsAtmo:Qe,phobos:le,air:M,entry:M?(T,ee)=>M.entry(T,ee):void 0,entryRoots:M?M.roots:void 0,ready:Promise.all(P),loadDeferred:E,update:C}}var Lt=e=>Math.min(1,Math.max(0,e)),pt=(e,t,r)=>e<=t?0:e>=r?1:(e=(e-t)/(r-t),e*e*(3-2*e)),so=e=>1-Math.pow(1-Lt(e),3),Jt=e=>e*e*e*(e*(e*6-15)+10),gt=(e,t,r)=>e+(t-e)*r;function xo(e,t,r,i){let o=e.length,c=[],A=[],w=new Array(o);if(o===2){let x=(t[1]-t[0])/(e[1]-e[0]||1);return I=>I>=e[1]?t[1]:t[0]+x*(I-e[0])}for(let x=0;x<o-1;x++)c[x]=e[x+1]-e[x],A[x]=(t[x+1]-t[x])/c[x];for(let x=1;x<o-1;x++)if(A[x-1]*A[x]<=0)w[x]=0;else{let I=2*c[x]+c[x-1],L=c[x]+2*c[x-1];w[x]=(I+L)/(I/A[x-1]+L/A[x])}let F=(x,I,L,P)=>{let g=((2*x+I)*L-x*P)/(x+I);return Math.sign(g)!==Math.sign(L)?g=0:Math.sign(L)!==Math.sign(P)&&Math.abs(g)>3*Math.abs(L)&&(g=3*L),g};return w[0]=r!==void 0?r*A[0]:F(c[0],c[1],A[0],A[1]),w[o-1]=i!==void 0?i*A[o-2]:F(c[o-2],c[o-3],A[o-2],A[o-3]),x=>{if(x<=e[0])return t[0]+w[0]*(x-e[0]);if(x>=e[o-1])return t[o-1];let I=0;for(;x>e[I+1];)I++;let L=(x-e[I])/c[I],P=L*L,g=P*L;return(2*g-3*P+1)*t[I]+(g-2*P+L)*c[I]*w[I]+(-2*g+3*P)*t[I+1]+(g-P)*c[I]*w[I+1]}}function on(e,t,r){let i=e.length,o=[],c=[],A=r?r.slice():new Array(i).fill(null);for(let w=0;w<i-1;w++)o[w]=e[w+1]-e[w],c[w]=(t[w+1]-t[w])/o[w];for(let w=0;w<i;w++)if(A[w]==null){if(w===0||w===i-1){A[w]=0;continue}if(c[w-1]*c[w]<=0)A[w]=0;else{let F=2*o[w]+o[w-1],x=o[w]+2*o[w-1];A[w]=(F+x)/(F/c[w-1]+x/c[w])}}return w=>{if(w<=e[0])return t[0];if(w>=e[i-1])return t[i-1];let F=0;for(;w>e[F+1];)F++;let x=(w-e[F])/o[F],I=x*x,L=I*x;return(2*L-3*I+1)*t[F]+(L-2*I+x)*o[F]*A[F]+(-2*L+3*I)*t[F+1]+(L-I)*o[F]*A[F+1]}}function tr(e){return xo(e.map(t=>t[0]),e.map(t=>t[1]))}function an(e,t,r,i){e.arcLengthDivisions=Math.max(e.arcLengthDivisions,4e3),e.needsUpdate=!0;let o=e.getLengths(),c=t.length,A=o[o.length-1],w=x=>{let I=x*(o.length-1),L=Math.floor(I);return L>=o.length-1?A:o[L]+(o[L+1]-o[L])*(I-L)},F=xo(t,t.map((x,I)=>w(I/(c-1))),r,i);return x=>e.getUtoTmapping(0,Math.min(A,Math.max(0,F(x))))}function or(e,t,r,i,o,c){let A=e.shadow.camera,w=e.shadow.mapSize,F=(A.right-A.left)/w.x,x=(A.top-A.bottom)/w.y;o.set(0,1,0).cross(r).normalize(),c.copy(r).cross(o);let I=t.dot(o),L=t.dot(c);e.target.position.copy(t).addScaledVector(o,Math.round(I/F)*F-I).addScaledVector(c,Math.round(L/x)*x-L),e.position.copy(e.target.position).addScaledVector(r,i)}function zs({THREE:e,SITE_ROT:t,AUS:r,U_PER_M:i,C0:o,L0:c,spaceCam:A}){let h=Math.log(65e4),G=Math.log(o.distanceTo(r)/i),J=h,Ae=r.clone().normalize(),R=Ae.clone().negate(),y=o.clone().sub(r).normalize(),E=o.distanceTo(r),Me=()=>new e.Vector3,_=new e.Quaternion,$=new e.Quaternion,Be=Me(),de=Me(),ke=Me(),fe=Me(),be=Me(),U=Me(),le=Me(),ge=Me(),me={},Te=null,Qe=null,ue=null,Ve=null,We=(He,ve,N,C)=>{for(let M=0;M<60;M++){let m=(N+C)/2;He(m)<ve?N=m:C=m}return(N+C)/2};function Ce(He){Ve=He;let{yA:ve,yT:N,yX:C,yE:M,S:m}=Ve,T=.5,ee=(-3*m(M)+4*m(M+T)-m(M+2*T))/(2*T);A(-1,Be,fe),A(m(M+T),de,fe),A(m(M+2*T),ke,fe);let z=Be.clone().multiplyScalar(-3).addScaledVector(de,4).addScaledVector(ke,-1).divideScalar(2*T),ce=z.dot(y),k=Math.max(ce,1e-6);me.dSdy=ee,me.v0=z.length(),me.r0=ce,me.r=k;let d=C+.46*(M-C),B=C+.64*(M-C),W=C+.82*(M-C),Z=k/E,j=.4/(M-W);Te=xo([ve,N,C,d,B,W,M],[125,170,290,4e4].map(Math.log).concat(G-1.4,G-.4,G),.7,Z/j),me.yH=We(Te,h,ve,M),ge.copy(z).addScaledVector(y,-ce),U.copy(ge).multiplyScalar((M-me.yH)/E);let ae=we=>We(Te,Math.log(we),ve,M);Qe=xo([ve,N,C,ae(1600),ae(7e3),ae(4e4)],[7.9,10.2,13.4,17.9,18.95,19.6],void 0,0),ue=xo([ve,N,C,ae(1600),ae(3e4)],[0,.3,.52,.8,1],void 0,0),Object.assign(me,{yA:ve,yT:N,yX:C,yM:d,yE:M,LAMH:h,LAM1:G,lamA:Te(ve),yNight:ae(4e4),yG1:ae(3e4)})}function Xe(He,ve){let{yA:N,yE:C}=Ve,M=Math.min(Math.max(He,N),C),m=Te(M),T=Math.exp(m);if(ve.lam=m,ve.s=Lt((He-N)/(C-N)),ve.fov=38,ve.hour=Qe(M),ve.g=Math.min(1,ue(M)),M<me.yH){let k=Jt(Lt((m-me.lamA)/(J-me.lamA))),d=e.MathUtils.lerp(-.08+.16*(M-N)/(C-N),t,k),B=e.MathUtils.degToRad(56+34*k);return ve.look.set(0,0,-10*(1-k)),ve.pos.set(Math.sin(d)*Math.cos(B),Math.sin(B),Math.cos(d)*Math.cos(B)).multiplyScalar(T).add(ve.look),ve.up.set(-Math.sin(d),0,-Math.cos(d)),ve.world="site",ve.dist=ve.pos.length(),ve.upk=k,ve}let ee=Lt((M-me.yH)/(C-me.yH)),z=ee*ee,ce=z*ee;return be.copy(Ae).multiplyScalar(2*ce-3*z+1).addScaledVector(y,3*z-2*ce).addScaledVector(U,ce-z).normalize(),ve.pos.copy(r).addScaledVector(be,T*i),le.copy(c).sub(ve.pos).normalize(),_.setFromUnitVectors(R,le),$.identity().slerp(_,Jt(Math.min(1,ee*1.1))),ve.look.copy(R).applyQuaternion($).multiplyScalar(T*i).add(ve.pos),ve.up.set(0,1,0),ve.world="globe",ve.dist=T,ve.upk=1,ve}return{layout:Ce,at:Xe,k:me,LAMH:h,LAM1:G}}var ar=30.250453*Math.PI/180,rn=-13*Math.PI/180;function sr(e,t={}){let r=(e-13.1)*15*Math.PI/180,i=Math.sin(ar)*Math.sin(rn)+Math.cos(ar)*Math.cos(rn)*Math.cos(r),o=Math.asin(i),c=Math.atan2(-Math.sin(r),Math.tan(rn)*Math.cos(ar)-Math.sin(ar)*Math.cos(r));return t.sinE=i,t.el=o,t.az=c,t.x=Math.cos(o)*Math.sin(c),t.y=i,t.z=-Math.cos(o)*Math.cos(c),t}var Ol=.79,rr=(e,t,r)=>{let i=Math.min(1,Math.max(0,(e-t)/(r-t)));return i*i*(3-2*i)},nr=Math.log;function Ps(e,t){let r=1+.3*(1-rr(e,.02,.45)),i=rr(-e,-.02,.12),o=1-.78*rr(t,nr(2e3),nr(4e4))*i,c=1+.66*Math.exp(-(((e-.0115)/(e>.0115?.016:.0135))**2)),A=1.05*r*o*c;return A+(Ol-A)*rr(t,nr(2e6),nr(9e6))}var $o=e=>{let t=(e%1009+1009)%1009;return(t*t*7+t*31+13)%1009/1009},Nt=(e,t,r)=>{let i=Math.min(1,Math.max(0,(e-t)/(r-t)));return i*i*(3-2*i)},ir=(e,t,r)=>e+(t-e)*r;var Bl=Math.PI/2,Vl=1.9,Ls=.25,za=4.5,nn=12,ks=1.2,ta=(()=>{let e=[],t=0,r=0,i=(g,h,G,J,Ae)=>{let R=Math.max(1,Math.round(Math.hypot(G-g,J-h)/Ls));for(let y=0;y<R;y++)e.push(g+(G-g)*y/R,h+(J-h)*y/R,Ae)},o=(g,h,G,J,Ae,R)=>{let y=Math.max(1,Math.round(Math.abs(Ae-J)*G/Ls));for(let E=0;E<y;E++){let Me=J+(Ae-J)*E/y;e.push(g+Math.cos(Me)*G,h+Math.sin(Me)*G,R)}};i(86,-420,86,-35,nn),o(78,-35,8,0,Math.PI/2,za),t=e.length/3,i(78,-27,-40,-27,za),o(-40,0,27,-Math.PI/2,-1.5*Math.PI,za),r=e.length/3,i(-40,27,78,27,za),o(78,35,8,-Math.PI/2,0,za),i(86,35,86,420,nn),e.push(86,420,nn);let c=e.length/3,A=new Float64Array(c),w=new Float64Array(c),F=new Float64Array(c),x=new Float64Array(c),I=new Float64Array(c),L=new Float64Array(c),P=new Float64Array(c);for(let g=0;g<c;g++)A[g]=e[g*3],w[g]=e[g*3+1],F[g]=e[g*3+2],g&&(x[g]=x[g-1]+Math.hypot(A[g]-A[g-1],w[g]-w[g-1]));for(let g=1;g<c;g++)F[g]=Math.min(F[g],Math.sqrt(F[g-1]**2+2*ks*(x[g]-x[g-1])));for(let g=c-2;g>=0;g--)F[g]=Math.min(F[g],Math.sqrt(F[g+1]**2+2*ks*(x[g+1]-x[g])));for(let g=1;g<c;g++)I[g]=I[g-1]+2*(x[g]-x[g-1])/(F[g]+F[g-1]);for(let g=0;g<c;g++){let h=Math.max(0,g-1),G=Math.min(c-1,g+1),J=Math.hypot(A[G]-A[h],w[G]-w[h]);L[g]=(A[G]-A[h])/J,P[g]=(w[G]-w[h])/J}return{n:c,X:A,Z:w,V:F,S:x,T:I,HX:L,HZ:P,sN:x[t],sS:x[r],len:x[c-1],T_DRIVE:I[c-1]}})(),oa=2,jo=66,lr=jo+2*oa,Gs=ta.T_DRIVE+lr,cr=Gs/4;lr>cr+14&&lr<2*cr-6||console.warn("yard.js: truck timetable out of its window",{DW:lr,HW:cr});var Fs=e=>{let t=ta,r=0,i=t.n-1;for(e=Math.min(t.len,Math.max(0,e));i-r>1;){let c=r+i>>1;t.S[c]<=e?r=c:i=c}let o=(e-t.S[r])/(t.S[i]-t.S[r]);return t.T[r]+(t.T[i]-t.T[r])*o},Ts=0,ln=0,Nl=e=>{let t=ta,r=0,i=t.n-1;for(e=Math.min(t.T_DRIVE,Math.max(0,e));i-r>1;){let o=r+i>>1;t.T[o]<=e?r=o:i=o}return Ts=r,ln=(e-t.T[r])/(t.T[i]-t.T[r]),t.S[r]+(t.S[i]-t.S[r])*ln};function Ul(e,t){let r=oa,i=e-(t-r);if(i<0)return e;if(i<2*r)return t-r+i-i*i/(4*r);let o=e-(t+r+jo);return o<0?t:o<2*r?t+o*o/(4*r):e-jo-2*r}var Il=(e,t)=>{let r=oa,i=e-(t-r);if(i<0)return 1;if(i<2*r)return 1-i/(2*r);let o=e-(t+r+jo);return o<0?0:o<2*r?o/(2*r):1},Ws=(e,t)=>(e%t+t)%t,ur=(e,t,r)=>{let i=(e-t)/(r-t);return i<=0||i>=1?0:6*i*(1-i)/(r-t)},Gl=2.2,Tl=3,Os=1.2,fr=(e,t)=>{let r=e.length,i=2*r-2,o=Ws(t,i);return e[o<r?o:i-o]},Bs=(e,t,r)=>Math.atan2(-(fr(e,t)-fr(e,t+1)),r);function sn(e,t,r,i,o){let c=i-r,A=t[1]-t[0],w=c/Gl,F=Math.hypot(c,A)/Tl,x=w+F,I=Math.floor(e/x),L=e-I*x,P=fr(t,I),g=fr(t,I+1);if(L<w){let h=L/w;o.x=r+c*Nt(h,0,1),o.z=P,o.yaw=Bs(t,I-1,c)*(1-Nt(L,0,Os)),o.v=c*ur(h,0,1)/w}else{let h=(L-w)/F,G=Nt(h,0,1);o.x=i-c*G,o.z=P+(g-P)*G,o.yaw=Bs(t,I,c)*Nt(L-w,0,Os),o.v=Math.hypot(c,A)*ur(h,0,1)/F}}var Wl=[-14,-7,0,7,14],jl=[-14.5,-9.5,-4.5],ql=[27,32,37],Vs=.45,Xl=.09,Kl=[[0,3,-9.5],[0,3,9.5],[4,3,-12],[-2,1.5,9.5],[0,3,-9.5],[-2,3,11],[0,3,-9.5],[0,3,9.5]],ea=.5,Ns=.6,Yl=2,Ql=1,Zl=.6,Us=.35,Jl=.3,Et=10,Rl=24,Is=[.06,.07,.1,.3,.404,.42,.44,.455,.46,.484,.512,.54,.568,.596,.624,.652,.69,.72,.8,.85,.86,.95],_l=8e-4,Hl=.0025,aa=[[-60,-42],[60,-42],[-60,42],[20,33]];function js(){let e=[0,1].map(()=>({on:!1,x:0,y:0,z:0,ph:0,sw:0,slew:0,boom:0,stick:0,load:!1,bayTruck:-1})),t=[0,1,2,3].map(()=>({on:!1,x:0,z:0,yaw:0,load:!1,fill:0,v:0,bay:!1})),r=[0,1].map(()=>({x:0,z:-29})),i={ex:e,tr:t,mix:r,dz:{on:!1,x:0,y:0,z:0,yaw:0,v:0},pump:{on:!1,bx:0,z:-29,C:[0,0,0]},crane:{slew:0,tr:0,drop:0},digOn:!1,xf:0,bay:0,pouring:!1,craneOn:!1,up:0,trucksOn:!1},o=new Float64Array(Rl*Et),c=new Float64Array(220),A=0,w=0,F=(N,C,M)=>{let m=A++*Et;o[m]=1,o[m+1]=N,o[m+2]=C,o[m+8]=o[m+9]=M},x=(N,C,M,m,T,ee,z,ce=0)=>{let k=A++*Et;o[k]=2,o[k+1]=N,o[k+2]=C,o[k+3]=Math.cos(M),o[k+4]=-Math.sin(M),o[k+5]=m+z+ce,o[k+6]=T+z+ce,o[k+7]=ee+z,o[k+9]=Math.hypot(Math.max(o[k+5],o[k+6]),o[k+7])},I=(N,C,M,m,T,ee,z,ce)=>{x(N,C,M,m,T,ee,z),o[(A-1)*Et+5]+=ce,o[(A-1)*Et+9]=Math.hypot(Math.max(o[(A-1)*Et+5],o[(A-1)*Et+6]),o[(A-1)*Et+7])},L=[new Float64Array(5),new Float64Array(5)];function P(N){let C=ta.sN+78,M=ta.sS- -40,m=L[0];m[0]=C-(N-1.64),m[2]=C-(N+15.5),m[1]=m[2]-22,m[3]=C-(N-15.5),m[4]=m[3]+22,m=L[1],m[0]=M+N+1.64,m[2]=M+N-15.5,m[1]=m[2]-22,m[3]=M+N+15.5,m[4]=m[3]+22}let g=(N,C)=>Ws(C-N*cr,Gs);function h(N,C,M){if(!i.trucksOn)return-1;for(let m=N;m<4;m+=2){let T=g(m,C);if(T>=M+oa+.2&&T+7<=M+oa+jo-.2)return m}return-1}let G=N=>N*.37;function J(N,C){let M=C>.06&&C<.42,m=-32+Nt(C,.07,.36)*76;i.digOn=M,i.xf=m,A=0,i.trucksOn=C>.07&&C<.42,x(52,-45,0,9.15,9.15,3.6,ea),x(62,44,0,3.1,3.1,1.2,ea);for(let Z=0;Z<aa.length;Z++)F(aa[Z][0],aa[Z][1],2.7+ea);let T=Nt(C,.4,.47);i.up=T,i.craneOn=T>.01,i.craneOn&&x(-4,4,0,3,3,3,ea);let ee=Math.min(7,Math.max(0,Math.floor((C-.47)/.028+.5))),z=C>.455&&C<.69;if(i.bay=ee,i.pouring=z,i.pump.on=z,z){let Z=-32+Math.floor(ee/2)*16+8,j=Kl[ee];i.pump.bx=Z;let ae=i.pump.C;ae[0]=Z+j[0]+Math.sin(N*Vs)*j[1],ae[1]=-4+3.5,ae[2]=j[2]+Math.cos(N*Vs*.8)*2,x(Z,-29,0,6.5,6.38,4.9,ea);for(let we=0;we<2;we++)r[we].x=Z+12+we*11,r[we].z=-29,x(r[we].x,-29,0,5.05,5.04,1.43,ea)}{let Z=N*Xl,j=i.crane;j.slew=-Math.PI/2+.5*(Math.sin(Z)*.7+Math.sin(Z*2.3)*.3),j.tr=12+(Math.sin(N*.13)*.5+.5)*36,j.drop=10+(Math.sin(N*.21)*.5+.5)*20}let ce=Math.min(26,Math.max(-28,m-6));P(ce);let k=Fs(L[0][0]),d=Fs(L[1][0]);for(let Z=0;Z<2;Z++){let j=e[Z],ae=Z===1&&C>.8,we=N/7+G(Z),xe=Math.floor(we),he=we-xe;j.on=M||Z===1&&C>.8&&C<.95,j.ph=he,j.sw=Nt(he,.35,.55)*(1-Nt(he,.7,.95)),j.x=ae?41:ce,j.y=ae?-1:-4*Nt(C,.07,.12),j.z=Z?13:-13;let ze=ae?-1:h(Z,(xe-G(Z))*7,Z?d:k),pe=j.sw,et=Z?-1:1;j.load=ze>=0,j.bayTruck=-1;let Ee=.35-Nt(he,0,.3)*.55,lt=1.05+Nt(he,.05,.33)*.9;if(j.load){let xt=Nt(pe,0,.4);j.slew=pe*et*Bl,j.boom=ir(Ee,1,xt),j.stick=-ir(lt,.6-Nt(he,.55,.68)*.25,xt)}else j.slew=-pe*et*Vl,j.boom=ir(Ee,.62,pe),j.stick=-ir(lt,.9-Nt(he,.55,.68)*.5,pe);j.on&&F(j.x,j.z,12)}w=A;for(let Z=0;Z<4;Z++){let j=t[Z],ae=L[Z%2],we=Z%2?d:k,xe=g(Z,N),he=Ul(xe,we),ze=Nl(he),pe=ta,et=Ts,Ee=Math.min(pe.n-1,et+1),lt=ln;j.on=i.trucksOn;let xt=5.5*Nt(ze,ae[1],ae[2])*(1-Nt(ze,ae[3],ae[4])),Dt=5.5*(ur(ze,ae[1],ae[2])*(1-Nt(ze,ae[3],ae[4]))-Nt(ze,ae[1],ae[2])*ur(ze,ae[3],ae[4])),wt=pe.HX[et]+(pe.HX[Ee]-pe.HX[et])*lt,Vt=pe.HZ[et]+(pe.HZ[Ee]-pe.HZ[et])*lt,Gt=Math.hypot(wt,Vt)||1,Mt=Vt/Gt,te=-wt/Gt;j.x=pe.X[et]+(pe.X[Ee]-pe.X[et])*lt+Mt*xt,j.z=pe.Z[et]+(pe.Z[Ee]-pe.Z[et])*lt+te*xt,j.yaw=Math.atan2(-(Vt/Gt+te*Dt),wt/Gt+Mt*Dt),j.v=(pe.V[et]+(pe.V[Ee]-pe.V[et])*lt)*Il(xe,we),j.bay=xt>.01;let Le=we+oa,tt=Le+jo;if(xe<Le)j.fill=0;else if(xe>tt)j.fill=1;else{let ot=Z%2,$e=G(ot),Ze=N-(xe-Le),n=Math.ceil((Ze+.2)/7+$e),u=Math.floor((Ze+jo-.2)/7+$e)-1,O=Math.floor(N/7+$e-.62);j.fill=u>=n?Math.min(1,Math.max(0,(O-n+1)/(u-n+1))):1}j.load=j.fill>.01,j.bay&&e[Z%2].on&&(e[Z%2].bayTruck=Z),j.on&&I(j.x,j.z,j.yaw,4.95,4.84,1.43,Ns,Ql*j.v+1.5)}let B=i.dz,W=!0;C<.1?(sn(N,Wl,-3,27,B),B.y=0):C>.3&&C<.44?(sn(N,jl,-26,9,B),B.y=-4):C>.86?(sn(N,ql,-42,6,B),B.y=0):(W=!1,B.x=B.z=B.v=B.y=B.yaw=0),B.on=W,W&&x(B.x,B.z,B.yaw,2.92,2.45,1.76,Ns,Yl*B.v+2)}function Ae(N,C,M){let m=N*Et,T=C-o[m+1],ee=M-o[m+2];if(o[m]===1)return Math.hypot(T,ee)-o[m+8];let z=o[m+3],ce=o[m+4],k=T*z+ee*ce,d=ee*z-T*ce,B=Math.max(-o[m+6]-k,k-o[m+5]),W=Math.abs(d)-o[m+7];return Math.hypot(Math.max(B,0),Math.max(W,0))+Math.min(Math.max(B,W),0)}let R=(N,C,M,m)=>{let T=N*Et,ee=o[T+9]+m;return Math.abs(C-o[T+1])<ee&&Math.abs(M-o[T+2])<ee},y=0,E=0;function Me(N,C){let M=N*Et,m=y-o[M+1],T=E-o[M+2];if(o[M]===1){let ae=Math.hypot(m,T),we=ae>1e-6?(o[M+8]+C)/ae:0;y=o[M+1]+(ae>1e-6?m*we:o[M+8]+C),E=o[M+2]+T*we;return}let ee=o[M+3],z=o[M+4],ce=o[M+5],k=o[M+6],d=o[M+7],B=m*ee+T*z,W=T*ee-m*z,Z,j;if(B<-k||B>ce||Math.abs(W)>d){let ae=Math.min(ce,Math.max(-k,B)),we=Math.min(d,Math.max(-d,W)),xe=Math.hypot(B-ae,W-we)||1;Z=ae+(B-ae)/xe*C,j=we+(W-we)/xe*C}else{let ae=ce-B,we=B+k,xe=d-W,he=W+d,ze=Math.min(ae,we,xe,he);Z=B,j=W,ze===ae?Z=ce+C:ze===we?Z=-k-C:ze===xe?j=d+C:j=-d-C}y=o[M+1]+Z*ee-j*z,E=o[M+2]+Z*z+j*ee}function _(N){for(let C=0;C<4;C++){let M=!1;for(let m=0;m<w;m++)R(m,y,E,N)&&Ae(m,y,E)<N&&(Me(m,N),M=!0);if(!M)break}}function $(N){for(let C=0;C<6;C++){let M=!1;for(let m=0;m<A;m++)R(m,y,E,N)&&Ae(m,y,E)<N&&(Me(m,N),M=!0);if(!M)break}}let Be=new Float64Array(5),de=new Float64Array(5),ke=46,fe=-33.25;function be(N,C,M,m){let T=$o(N*31+C*7),ee=$o(N*17+C*3+5),z,ce,k=0,d=$o(N*29+C*11)*6.2832;if(N<26&&M>.44&&M<.72){let B=Math.min(7,i.bay+(N%3===0?1:0));z=-32+Math.floor(B/2)*16+2+T*12,ce=(B%2?2:-17)+ee*15,k=-4}else if(N<26&&M>=.72){let B=((N*7+C)%78+78)%78;B>39&&(B=78-B);let W=Math.floor(B/5),Z=W%2?4-B%5:B%5;z=-28+W*8+(T-.5)*3,ce=-16+Z*8+(ee-.5)*3,k=-4+(M>.85&&z<0?3.75:0)}else if(N<34&&i.digOn){let B=e[N%2?0:1],W=(B.z<0?1:-1)*(.05+T*.55),Z=12+1.5+ee*3.5;z=B.x+Math.cos(W)*Z,ce=B.z+Math.sin(W)*Z,d=Math.atan2(-(B.z-ce),B.x-z)}else z=ke+($o(N*5+9)-.5)*13+(T-.5)*12+6.5,ce=fe+(ee-.5)*6.5;y=z,E=ce,_(Zl),m[0]=y,m[1]=k,m[2]=E,m[3]=d}let U=N=>N-Math.round(N/6.2832)*6.2832;function le(N){let C=1;for(let M=0;M<Is.length;M++)C=Math.min(C,Nt(Math.abs(N-Is[M]),_l,Hl));return C}let ge=new Float64Array(12),me=new Float64Array(12),Te=new Float64Array(12),Qe=new Float64Array(8),ue=new Float64Array(8),Ve=new Uint8Array(8),We=new Uint8Array(8),Ce=2;function Xe(N,C,M,m,T,ee){let z=N*Et,ce=o[z+9]+ee,k=o[z+1],d=o[z+2];if(Math.max(C,m)<k-ce||Math.min(C,m)>k+ce||Math.max(M,T)<d-ce||Math.min(M,T)>d+ce)return!1;let B=Math.min(160,Math.ceil(Math.hypot(m-C,T-M)*4));for(let W=0;W<=B;W++)if(Ae(N,C+(m-C)*W/B,M+(T-M)*W/B)<ee)return!0;return!1}function He(N,C,M,m){Ce=2,ge[0]=N,me[0]=C,ge[1]=M,me[1]=m;for(let T=0;T<w;T++){if(!Xe(T,N,C,M,m,.45))continue;let ee=T*Et,z=o[ee+1],ce=o[ee+2],k=((o[ee]===1?o[ee+8]:Math.hypot(Math.max(o[ee+5],o[ee+6]),o[ee+7]))+1)/.9239,d=2*k*.3827;for(let xe=0;xe<8;xe++){let he=xe*.7854+.3927;Qe[xe]=z+Math.cos(he)*k,ue[xe]=ce+Math.sin(he)*k,Ve[xe]=Xe(T,N,C,Qe[xe],ue[xe],.45)?0:1,We[xe]=Xe(T,Qe[xe],ue[xe],M,m,.45)?0:1}let B=1e9,W=-1,Z=0,j=1;for(let xe=0;xe<8;xe++)if(Ve[xe]){for(let he=0;he<8;he++)if(We[he])for(let ze=-1;ze<=1;ze+=2){let pe=ze>0?(he-xe+8)%8:(xe-he+8)%8,et=Math.hypot(Qe[xe]-N,ue[xe]-C)+pe*d+Math.hypot(M-Qe[he],m-ue[he]);et<B&&(B=et,W=xe,Z=he,j=ze)}}if(W<0)return;let ae=1,we=W;for(ge[0]=N,me[0]=C;ge[ae]=Qe[we],me[ae]=ue[we],ae++,we!==Z;)we=(we+j+8)%8;ge[ae]=M,me[ae]=m,Ce=ae+1;return}}function ve(N,C){let M=le(C);for(let m=0;m<44;m++){let T=6+6*$o(m*13+3),ee=$o(m*7+1),z=Math.floor(N/T+ee),ce=(N/T+ee-z)*T;be(m,z-1,C,Be),be(m,z,C,de),He(Be[0],Be[2],de[0],de[2]),Te[0]=0;for(let lt=1;lt<Ce;lt++)Te[lt]=Te[lt-1]+Math.hypot(ge[lt]-ge[lt-1],me[lt]-me[lt-1]);let k=de[1]-Be[1],d=Math.hypot(Te[Ce-1],k),B=Math.min(5,Math.max(1.3,d/(.7*T))),W=d>.02?Math.min(d/B,.95*T):0,Z=W>0?Math.min(1,ce/W):1,j=Z*Te[Ce-1],ae=1;for(;ae<Ce-1&&Te[ae]<j;)ae++;let we=Te[ae]-Te[ae-1],xe=we>1e-9?(j-Te[ae-1])/we:1,he=ge[ae]-ge[ae-1],ze=me[ae]-me[ae-1],pe=W>0?Math.atan2(-ze,he):de[3];W>0&&ce<.5&&(pe+=U(Be[3]-pe)*(1-Nt(ce,0,.5))),ce>W&&(pe+=U(de[3]-pe)*Nt(ce-W,0,.8)),y=ge[ae-1]+he*xe,E=me[ae-1]+ze*xe,$(Us);let et=M;for(let lt=0;lt<A&&et>0;lt++)R(lt,y,E,Us)&&Ae(lt,y,E)<Jl&&(et=0);let Ee=m*5;c[Ee]=y,c[Ee+1]=Be[1]+k*Z,c[Ee+2]=E,c[Ee+3]=pe,c[Ee+4]=et}}return{M:i,Z:o,crew:c,machines:J,crewStep:ve,zsd:Ae,get nZ(){return A},get nS(){return w}}}var La={lat:30.250453,lon:-97.719913},dr=17*Math.PI/180,Pa=400,ra=180,Co=140,hr=164/11,Do=4;var qs=`
float Hh(float n){ float a=mod(n,1009.); return mod(a*a*7.+a*31.+13.,1009.)/1009.; }
float hwX(float k){ return mod(k,4.)==0.?11.:6.5; } float hwZ(float m){ return mod(m,5.)==0.?11.:6.5; }
float h21(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
float vn(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*vn(p); p*=2.03; a*=.5; } return v; }
float sdBox(vec2 p, vec2 c, vec2 h){ vec2 q=abs(p-c)-h; return length(max(q,0.))+min(max(q.x,q.y),0.); }
float cov(float d, float w){ return clamp(0.5-d/max(w,1e-3),0.,1.); }   // anti-aliased coverage of a signed distance
vec4 cubicW(float v){ float v2=v*v, v3=v2*v; return vec4(1.-3.*v+3.*v2-v3, 4.-6.*v2+3.*v3, 1.+3.*v+3.*v2-3.*v3, v3)/6.; }
float bicubicR(sampler2D t, vec2 uv, vec2 res){   // B-spline from 4 bilinear taps: low-res maps stay round up close
  uv=uv*res-.5; vec2 f=fract(uv); uv-=f; vec4 xc=cubicW(f.x), yc=cubicW(f.y);
  vec4 c=uv.xxyy+vec2(-.5,1.5).xyxy, sw=vec4(xc.xz+xc.yw, yc.xz+yc.yw), o=(c+vec4(xc.yw,yc.yw)/sw)/res.xxyy;
  float a=texture2D(t,o.xz).r, b=texture2D(t,o.yz).r, d=texture2D(t,o.xw).r, e=texture2D(t,o.yw).r;
  return mix(mix(e,d,sw.x/(sw.x+sw.y)), mix(b,a,sw.x/(sw.x+sw.y)), sw.z/(sw.z+sw.w)); }
`,$l=e=>`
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
}`,Xs=e=>`{
  vec2 bp=vLoc.xz; float bw=max(length(fwidth(bp)),1e-3), fade=1.-smoothstep(.15,.9,bw);   // only where it can resolve
  if(fade>0.){
    float e=.18; vec2 ex=vec2(e,0.), ez=vec2(0.,e);
    #define BH(q) (dot(ortho(toGeo(q)),vec3(.3,.5,.2))*.9*uOrthoOn+fb((q)*1.6)*.1+vn((q)*6.)*.025)
    float gx=(BH(bp+ex)-BH(bp-ex))/(2.*e), gz=(BH(bp+ez)-BH(bp-ez))/(2.*e);
    #undef BH
    normal=normalize(normal+(viewMatrix*vec4(-gx,0.,-gz,0.)).xyz*${e}*fade);
  } }`;function Ks({THREE:e,scene:t,renderer:r,sunLight:i,hemi:o,ORIGIN:c,earthU:A,ortho:w={}}){let F=w.lotHalf||200,x=$l(F),I=new e.Group;I.position.copy(c),I.visible=!1,t.add(I);let L={uG:{value:0},uNight:{value:0},uT:{value:0},uWork:{value:0},uSunL:{value:new e.Vector3(0,1,0)},uOrigin:{value:c.clone()},tMap:A.tMap,tLights:A.tLights,uLL:{value:new e.Vector2(La.lat,La.lon)},uDig:{value:0},uPile:{value:0},uBack:{value:0},uClear:{value:0},uProg:{value:0},tOrtho:{value:null},uOrthoOn:{value:0},tOrthoL:{value:null},uOrthoLOn:{value:0},tOrthoB:{value:null},uOrthoBOn:{value:0},tOrthoC:{value:null},uOrthoCOn:{value:0},uRot:{value:new e.Vector2(Math.cos(dr),Math.sin(dr))}};{let n=new e.DataTexture(new Uint8Array([90,80,66,255]),1,1);n.needsUpdate=!0,L.tOrtho.value=n,L.tOrthoL.value=n}{let n=new e.DataTexture(new Uint8Array([70,72,60,255]),1,1);n.needsUpdate=!0,L.tOrthoB.value=n,L.tOrthoC.value=n}let P={},g=500,h=(n,u,O,b=!1)=>n?So(e,n,{flipY:!0,colorSpace:e.SRGBColorSpace}).then(v=>{if(v.anisotropy=8,v.needsUpdate=!0,r&&r.initTexture)try{r.initTexture(v)}catch{}return L[u].value=v,b?P[O]=performance.now():L[O].value=1,!0},()=>!1):Promise.resolve(!1),G=Promise.all([h(w.lot,"tOrthoL","uOrthoLOn"),h(w.site,"tOrtho","uOrthoOn")]),J=Promise.all([G,h(w.km8,"tOrthoB","uOrthoBOn",!0),h(w.km80,"tOrthoC","uOrthoCOn",!0)]),Ae=0,R=(n,u,O,b,v,X,p,Y,oe)=>{let q="tfsite"+Ae++;return n.customProgramCacheKey=()=>q,n.onBeforeCompile=Q=>{Object.assign(Q.uniforms,L),Q.vertexShader=`uniform vec3 uOrigin; uniform float uDig,uPile,uBack; varying vec3 vLoc;
`+qs+u+`
`+Q.vertexShader,Y&&(Q.vertexShader=Q.vertexShader.replace("#include <beginnormal_vertex>",Y)),Q.vertexShader=Q.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
`+O+`
vLoc=(modelMatrix*vec4(transformed,1.)).xyz-uOrigin;`),Q.fragmentShader=`uniform float uG,uNight,uT,uWork,uClear,uProg,uOrthoOn,uOrthoLOn,uOrthoBOn,uOrthoCOn; uniform vec3 uSunL; uniform sampler2D tMap,tLights,tOrtho,tOrthoL,tOrthoB,tOrthoC; uniform vec2 uLL,uRot; varying vec3 vLoc;
`+qs+x+b+`
`+Q.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+v).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
`+X).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
`+p).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
`+(oe||""))},n},y=`
  vec3 SOD=vec3(1.,.58,.24);
  vec2 llUv(vec2 p){ float lat=uLL.x-p.y/110574., lon=uLL.y+p.x/(111320.*cos(radians(uLL.x))); return vec2((lon+180.)/360.,(lat+90.)/180.); }
  // one house slot: returns roof coverage and fills colour/height; painted only outside the 3D ring
  float house(vec2 lc, float ci, float cj, float row, out vec3 roof, out float ht, out vec2 porch, out float pool, out vec2 poolC, float w){
    float s=floor((lc.x+82.)/${hr.toFixed(6)}); roof=vec3(0.); ht=0.; pool=0.; porch=vec2(1e5); poolC=vec2(1e5);
    if(s<0.||s>10.) return 0.;
    float n=ci*157.+cj*311.+row*71.+s*13.+500.;
    if(Hh(n)>0.92) return 0.;
    float cx=-82.+(s+.5)*${hr.toFixed(6)}, front=row<.5? -70.+hwZ(cj-1.) : 70.-hwZ(cj), dir=row<.5?1.:-1.;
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
    vec2 uS=p/vec2(${ra}.,${Co}.), dS=abs(fract(uS)-.5)*vec2(${ra}.,${Co}.);
    float hS=3., sgS=max(hS,sg0), sa=max(1.5,sg0);
    float gX=h21(vec2(floor(uS.x),floor(uS.y+.5))+.37), gZ=h21(vec2(floor(uS.x+.5),floor(uS.y))+5.71);
    float segX=step(.18,gX)*(.4+1.2*fract(gX*13.1)), segZ=step(.18,gZ)*(.4+1.2*fract(gZ*13.1));
    float ddX=mod(p.y,36.)-18., ddZ=mod(p.x,36.)-18., fa=smoothstep(4.,9.,sa), dn=36.*1.5/(1.7725*sa);
    float dotX=mix(exp(-ddX*ddX/(sa*sa))*dn,1.,fa), dotZ=mix(exp(-ddZ*ddZ/(sa*sa))*dn,1.,fa);
    float Lst=(exp(-dS.x*dS.x/(sgS*sgS))*segX*dotX+exp(-dS.y*dS.y/(sgS*sgS))*segZ*dotZ)*hS/sgS;
    float mSt=1.7725*hS*(1./${ra}.+1./${Co}.)*.82;
    float fS=smoothstep(.05*${Co}.,.13*${Co}.,sgS), aS=.14*(1.-.92*fS); S+=aS*mix(Lst/mSt,1.,fS); W+=aS;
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
    float ci=floor(p.x/${ra}.+.5), cj=floor(p.y/${Co}.+.5);
    vec2 lc=p-vec2(ci*${ra}.,cj*${Co}.);
    float kx=lc.x>0.?ci:ci-1., kz=lc.y>0.?cj:cj-1.;
    float dX=${ra/2}.-abs(lc.x), dZ=${Co/2}.-abs(lc.y);          // distance to the street centrelines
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
        float s=floor((lc.x+82.)/${hr.toFixed(6)}), cxs=-82.+(s+.5)*${hr.toFixed(6)};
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
        if(!in3D) for(int k=0;k<3;k++){
          float n=ci*157.+cj*311.+row*71.+s*13.+500.+float(k);
          if(Hh(n+10.)<.6){ vec2 tc=vec2(cxs+(Hh(n+20.)-.5)*12., (row<.5?-1.:1.)*(Hh(n+30.)*45.+12.)); float tr=3.+Hh(n+40.)*4.;
            float tt=cov(length(lc-tc)-tr*(.85+.25*vn(lc*.5)),w), ts=cov(length(lc-tc-so*.8)-tr,w);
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
  }`,E=R(new e.MeshStandardMaterial({roughness:1,metalness:0,polygonOffset:!0,polygonOffsetFactor:2,polygonOffsetUnits:2}),"","",y+`
vec3 gA; float gR; vec3 gE;`,`if(abs(vLoc.x)<74.8&&abs(vLoc.z)<54.8) discard; // the lot mesh owns this patch (the pit goes below the ground plane)
  float gw=max(length(fwidth(vLoc.xz)),1e-3); groundShade(vLoc.xz,gw,gA,gR,gE);
  { vec2 gq=toGeo(vLoc.xz); vec4 ph=photoLayers(gq); if(ph.a>0.){ gA=mix(gA,ph.rgb,ph.a); gR=mix(gR,.95,ph.a); }
    float ow=uOrthoOn*circW(gq,400.); if(ow>0.) gE=mix(gE,orthoNight(gq,gw)*uNight,ow*(1.-smoothstep(1.,3.,gw))); }
  diffuseColor.rgb=gA;`,"roughnessFactor=gR;","totalEmissiveRadiance+=gE;",null,Xs(.35)),Me=new e.Mesh(new e.PlaneGeometry(1,1).rotateX(-Math.PI/2),E);Me.position.y=-.06,Me.receiveShadow=!0,Me.frustumCulled=!1,I.add(Me);let _=`
  float pitH(vec2 p){
    vec2 q=abs(p)-vec2(32.,20.); float dr=max(q.x,q.y);
    float m=1.-smoothstep(-3.,0.,dr);
    float xf=-32.+uDig*76.;                             // the dig face sweeps west to east
    float f=smoothstep(xf,xf-7.,p.x);
    float h=-${Do}.*m*f;
    // haul ramp up the east side
    float rx=clamp((p.x-30.)/22.,0.,1.), rm=(1.-smoothstep(4.5,7.,abs(p.y)))*step(29.,p.x)*step(p.x,52.);
    h=min(h,-${Do}.*(1.-rx)*rm*smoothstep(.55,.9,uDig)*(1.-uBack));
    // ground topography outside the dig: gentle swales, a few windrows from grading, all easing to 0 at the lot edge
    float edge=(1.-smoothstep(62.,74.,abs(p.x)))*(1.-smoothstep(42.,54.,abs(p.y)));
    float topo=(fb(p*.022+3.)-.47)*1.6+(vn(p*.11)-.5)*.35+smoothstep(.55,1.,sin(p.y*.42+fb(p*.05)*4.))*.22;
    h+=topo*edge*(1.-m*f);
    // spoil pile
    float r=length((p-vec2(-52.,-38.))*vec2(1.,1.3));
    h+=uPile*7.*exp(-r*r/160.)*(.8+.4*vn(p*.15));
    return h;
  }`,$=R(new e.MeshStandardMaterial({roughness:1,metalness:0}),_,"transformed.y+=pitH(position.xz);",`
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
    if(abs(p.x)<31.&&abs(p.y)<19.&&y<-${Do-.4}){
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
    vec2 LT[4]; ${aa.map(([n,u],O)=>`LT[${O}]=vec2(${n}.,${u}.);`).join(" ")}
    for(int i=0;i<4;i++){ float d=length(p-LT[i]); E+=col*vec3(1.,.93,.8)*.25*exp(-d*d/700.)*uWork; }
    lA=col; lR=rough; lE=E;
    diffuseColor.rgb=lA;`,"roughnessFactor=lR;","totalEmissiveRadiance+=lE;",`vec3 objectNormal; { float e=.6; vec2 p=position.xz;
      objectNormal=normalize(vec3(-(pitH(p+vec2(e,0.))-pitH(p-vec2(e,0.)))/(2.*e),1.,-(pitH(p+vec2(0.,e))-pitH(p-vec2(0.,e)))/(2.*e))); }
    #ifdef USE_TANGENT
      vec3 objectTangent = vec3( tangent.xyz );
    #endif`,Xs(.9)),Be=new e.Mesh(new e.PlaneGeometry(150,110,150,110).rotateX(-Math.PI/2),$);Be.receiveShadow=!0,I.add(Be);let de=(n,u=.7,O=0,b)=>new e.MeshStandardMaterial({color:n,roughness:u,metalness:O,...b?{emissive:b}:{}}),ke={yel:de(15774218,.5,.1),dark:de(1842204,.85),glass:de(1450540,.15,.4),white:de(15328991,.55),conc:de(12038824,.9),grey:de(8223607,.6,.3),orange:de(15229980,.5),blue:de(2775720,.6),ply:de(12613434,.8),rust:de(8010524,.9),green:de(2242602,.9),lamp:new e.MeshBasicMaterial({color:16777215}),drum:de(14210252,.4,.3)},fe=(n,u,O,b,v=0,X=0,p=0,Y)=>{let oe=new e.Mesh(new e.BoxGeometry(n,u,O),b);return oe.position.set(v,X,p),oe.castShadow=oe.receiveShadow=!0,(Y||I).add(oe),oe},be=(n,u,O,b,v,X,p,Y="z")=>{let oe=new e.CylinderGeometry(n,n,u,14);Y==="z"?oe.rotateX(Math.PI/2):Y==="x"&&oe.rotateZ(Math.PI/2);let q=new e.Mesh(oe,O);return q.position.set(b,v,X),q.castShadow=!0,p.add(q),q},U=new e.Matrix4,le=new e.Quaternion,ge=new e.Vector3,me=new e.Vector3,Te=new e.Vector3(0,1,0),Qe=new e.Vector3(1e-4,1e-4,1e-4),ue=(n,u,O)=>{let b=Math.min(1,Math.max(0,(n-u)/(O-u)));return b*b*(3-2*b)},Ve=[],We=new e.InstancedMesh(new e.IcosahedronGeometry(1,1),de(2044692,.95),Ve.length);We.castShadow=We.receiveShadow=!0,I.add(We);{let n=[];for(let O=-75;O<75;O+=3)n.push([O+1.5,-55,0],[O+1.5,55,0]);for(let O=-55;O<55;O+=3)n.push([-75,O+1.5,1]),O>-32&&O<-6||O>18&&O<42||n.push([75,O+1.5,1]);let u=new e.InstancedMesh(new e.BoxGeometry(3,1.8,.08).translate(0,.9,0),ke.green,n.length);n.forEach(([O,b,v],X)=>{U.compose(ge.set(O,0,b),le.setFromAxisAngle(Te,v?Math.PI/2:0),me.set(1,1,1)),u.setMatrixAt(X,U)}),u.castShadow=!0,I.add(u)}let Ce=[new e.PointLight(16773336,0,90,1.6),new e.PointLight(16773336,0,90,1.6)];Ce[0].position.set(-30,14,-10),Ce[1].position.set(30,14,10),Ce.forEach(n=>I.add(n));let{exA:Xe,exB:He,trucks:ve,dozer:N,pump:C,mixers:M,crane:m,crew:T,towers:ee,roofs:z}=rs({THREE:e,group:I,D:Do,towers:aa}),ce=js(),k=ce.M,d=[];for(let n=-28;n<=28;n+=8)for(let u=-16;u<=16;u+=8)d.push([n,u]);let B=new e.InstancedMesh(new e.BoxGeometry(.75,1,.75).translate(0,.5,0),ke.conc,d.length);B.castShadow=B.receiveShadow=!0,I.add(B);let W=[[-12,-4,8,6],[14,5,6,6]].map(([n,u,O,b])=>{let v=fe(O,1,b,ke.conc,n,-Do,u);return v.geometry.translate(0,.5,0),v}),Z=[];for(let n=-28;n<28;n+=8)for(let u=-18;u<18;u+=9)Z.push([n+4,u+4.5]);let j=new e.InstancedMesh(new e.BoxGeometry(7.8,.35,8.8),ke.ply,Z.length);j.castShadow=j.receiveShadow=!0,I.add(j);let ae={},we=new e.Vector3,xe=new e.Color,he=new e.Color,ze=ee[0].material.color.clone(),pe=e.MathUtils.degToRad(.1),et=e.MathUtils.degToRad(2.5),Ee=new e.Vector3,lt=new e.Vector3(1,0,0),xt=(n,u,O)=>{Ee.subVectors(O,u);let b=Ee.length();n.position.copy(u).add(O).multiplyScalar(.5),n.scale.set(b,1,1),n.quaternion.setFromUnitVectors(lt,Ee.normalize())},Dt=new e.Vector3,wt=new e.Vector3,Vt=new e.Vector3,Gt=new e.Vector3,Mt=new e.Vector3,te=new e.Vector3(0,1,0),Le=n=>or(i,c,n,400,Gt,Mt);function tt({g:n,t:u,hour:O}){for(let K in P){let se=Math.min(1,(performance.now()-P[K])/g);L[K].value=se*se*(3-2*se),se>=1&&delete P[K]}let b=n,{sinE:v,el:X,az:p}=sr(O,ae),Y=Math.round(.5*(X+et+Math.sqrt((X-et)**2+4e-4))/pe)*pe,oe=Math.round(p/pe)*pe;we.set(Math.cos(Y)*Math.sin(oe),Math.sin(Y),-Math.cos(Y)*Math.cos(oe));let q=ue(v,-.1,.12),Q=1-q,Ne=1-ue(v,.05,.5);L.uSunL.value.copy(we),L.uNight.value=ue(-v,-.02,.12),L.uT.value=u,L.uG.value=n,L.uProg.value=b,L.uWork.value=L.uNight.value*ue(b,.03,.06),i.color.setRGB(1,.93-Ne*.25,.85-Ne*.45),i.intensity=3.2*ue(v,-.02,.1),Le(we),o.color.copy(xe.setRGB(.42,.58,1).lerp(he.setRGB(.06,.07,.12),Q)),o.groundColor.setRGB(.42*q+.02,.34*q+.02,.24*q+.03),o.intensity=.6+.95*q;let ct=L.uWork.value;Ce.forEach(K=>K.intensity=140*ct),ee[0].material.color.copy(ze).multiplyScalar(ct),ee.forEach(K=>K.visible=ct>.002),L.uClear.value=ue(b,0,.07),L.uDig.value=ue(b,.07,.36),L.uPile.value=ue(b,.08,.24)*(1-ue(b,.3,.46))*.9+.1*ue(b,.3,.46),L.uBack.value=ue(b,.8,.93),Ve.forEach(([K,se,ne],ht)=>{let kt=1-ue(b,.005+ht*.004,.02+ht*.004);U.compose(ge.set(K,ne*.55+1.6,se),le.setFromAxisAngle(Te,ht),kt>.01?me.set(ne*kt,ne*.55*kt,ne*kt):Qe),We.setMatrixAt(ht,U)}),We.instanceMatrix.needsUpdate=!0,ce.machines(u,b);for(let K=0;K<2;K++){let se=K?He:Xe,ne=k.ex[K];se.g.visible=ne.on,se.up.rotation.y=ne.slew,se.boom.rotation.z=ne.boom,se.stick.rotation.z=ne.stick,se.g.position.set(ne.x,ne.y,ne.z),se.g.rotation.y=0}for(let K=0;K<4;K++){let se=ve[K],ne=k.tr[K];se.g.visible=ne.on,se.g.position.set(ne.x,0,ne.z),se.g.rotation.y=ne.yaw,se.load.visible=ne.load,se.load.scale.y=.6+.4*ne.fill}{let K=k.dz;N.visible=K.on,K.on&&(N.position.set(K.x,K.y,K.z),N.rotation.y=K.yaw)}let Ue=k.pouring;if(C.g.visible=C.s1.visible=C.s2.visible=C.hose.visible=M[0].g.visible=M[1].g.visible=Ue,Ue){let K=k.pump.bx,se=k.pump.C;C.g.position.set(K,0,-29),Dt.set(K,3.2,-29),Vt.set(se[0],se[1],se[2]),wt.copy(Dt).lerp(Vt,.45),wt.y=16,xt(C.s1,Dt,wt),xt(C.s2,wt,Vt),xt(C.hose,Vt,ge.copy(Vt).setY(-Do+.2));for(let ne=0;ne<2;ne++){let ht=M[ne];ht.g.position.set(k.mix[ne].x,0,k.mix[ne].z),ht.d.rotation.x=u*3+ne}}{let K=k.up,se=40*K+.01,ne=k.crane;m.g.visible=K>.01,m.mast.scale.y=se,m.top.position.y=se,m.top.visible=K>.95,m.top.rotation.y=ne.slew,m.trolley.position.x=ne.tr,m.line.scale.y=ne.drop,m.line.position.y=-.8-ne.drop/2,m.hook.position.y=-1.2-ne.drop}d.forEach(([K,se],ne)=>{let ht=Math.floor((K+32)/16)*2+(se<0?0:1),kt=ue(b,.47+ht*.028+.07,.47+ht*.028+.12);U.compose(ge.set(K,-Do,se),le.identity(),kt>.01?me.set(1,3.6*kt,1):Qe),B.setMatrixAt(ne,U)}),B.instanceMatrix.needsUpdate=!0,W.forEach((K,se)=>{let ne=ue(b,.56+se*.03,.98);K.visible=ne>.01,K.scale.y=Math.max(.01,13*ne)}),Z.forEach(([K,se],ne)=>{let ht=ue(b,.8+(K+28)/56*.15+ne%4*.01,.84+(K+28)/56*.15+ne%4*.01);U.compose(ge.set(K,-.25,se),le.identity(),ht>.5?me.set(1,1,1):Qe),j.setMatrixAt(ne,U)}),j.instanceMatrix.needsUpdate=!0,ce.crewStep(u,b);let Fe=ce.crew;for(let K=0;K<44;K++){let se=K*5,ne=Fe[se+4];U.compose(ge.set(Fe[se],Fe[se+1],Fe[se+2]),le.setFromAxisAngle(Te,Fe[se+3]),ne>.01?me.set(ne,ne,ne):Qe),T.setMatrixAt(K,U)}return T.instanceMatrix.needsUpdate=!0,{hour:O,prog:b,sinE:v,sunL:we,night:L.uNight.value}}function ot(n,u){let O=Math.max(4e3,u*12);Me.scale.set(O,1,O),Me.position.x=n.x,Me.position.z=n.z}let $e=.05;async function Ze({next:n=()=>Promise.resolve(),alive:u=()=>!0}={}){let O=await os();if(!u())return null;let b=ns(e,as(O,$e)),v=0,X=0;try{for(let p of z){if(await n(),!u())return null;v+=ss(p,b),X++}}finally{for(let p in b)b[p].dispose()}return{machines:X,tris:v}}return{group:I,update:tt,follow:ot,uniforms:L,D:Do,ready:G,readyAll:J,addShrouds:Ze}}var cn=Math.log,mr=(e,t,r)=>{let i=Math.min(1,Math.max(0,(e-t)/(r-t)));return i*i*(3-2*i)},vr=17*Math.PI/180,ec=(e,t,r)=>r.set(e*Math.cos(vr)+t*Math.sin(vr),0,-e*Math.sin(vr)+t*Math.cos(vr)),Ys=[{D:3900,nx:-.34,ny:.3,r:260,turn:240,v:3200,span:36,drift:50,T:7.5},{D:6800,nx:.34,ny:0,r:420,turn:-70,v:3200,span:60,drift:50,T:8.5},{D:5e3,nx:.5,ny:.55,alt:1600,hdg:172,v:1800,span:36,land:!0,drift:300,T:14},{D:7e3,nx:.75,ny:.8,alt:2300,hdg:175,v:1800,span:34,land:!0,drift:300,T:16},{D:4500,nx:-.6,ny:-.5,alt:2e3,hdg:352,v:2e3,span:36,drift:300,T:15,hi:!0},{D:14e3,nx:-.5,ny:.4,alt:9500,hdg:62,v:3e3,span:60,drift:300,T:13,hi:!0},{D:18e3,nx:.45,ny:-.3,alt:11300,hdg:258,v:3200,span:64,drift:300,T:12,hi:!0},{D:11e3,nx:-.2,ny:.6,alt:7200,hdg:128,v:2600,span:36,drift:300,T:15,hi:!0}],Qs=[[-.5,0,-.12,0],[.5,0,-.12,1],[0,.03,-.52,2],[-.5,0,-.135,3],[.5,0,-.135,3],[0,.07,.02,4],[0,-.06,.06,4]],tc=[[-.11,-.04,.14,5],[.11,-.04,.14,5]],oc=`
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
}`,ac=`float ss2(float x,float a,float b){ return clamp((x-a)/max(b-a,1e-4),0.,1.); }
`,rc=`
varying vec3 vCol; varying float vK;
void main(){
  vec2 q=gl_PointCoord*2.-1.; float d2=dot(q,q); if(d2>1.) discard;
  float g=mix(exp(-d2*2.5)*(1.-d2),exp(-d2*40.)+.12*exp(-d2*6.)*(1.-d2),vK); // a soft dot when it is a point; hot core + halo up close
  gl_FragColor=vec4(vCol*g,1.);
}`;function Zs({THREE:e,parent:t,high:r=!0}){let i=r?Ys:Ys.filter(fe=>!fe.hi),o=i.length,c=[],A=[],w=[];i.forEach((fe,be)=>{for(let[U,le,ge,me]of fe.land?Qs.concat(tc):Qs)c.push(be),A.push(me),w.push(U*fe.span,le*fe.span,ge*fe.span)});let F=new e.BufferGeometry;F.setAttribute("position",new e.BufferAttribute(new Float32Array(c.length*3),3)),F.setAttribute("aId",new e.BufferAttribute(new Float32Array(c),1)),F.setAttribute("aKind",new e.BufferAttribute(new Float32Array(A),1)),F.setAttribute("aOff",new e.BufferAttribute(new Float32Array(w),3));let x=()=>new e.Vector3,I={uC:{value:Array.from({length:8},x)},uF:{value:Array.from({length:8},()=>new e.Vector3(0,0,-1))},uA:{value:new Array(8).fill(0)},uPh:{value:i.map((fe,be)=>be*.618034%1).concat(new Array(8-o).fill(0))},uT:{value:0},uProj:{value:1e3},uMin:{value:2},uMax:{value:72}},L=new e.ShaderMaterial({uniforms:I,vertexShader:oc.replace("void main(){",ac+"void main(){"),fragmentShader:rc,transparent:!0,depthWrite:!1,depthTest:!0,blending:e.AdditiveBlending,fog:!1}),P=new e.Points(F,L);P.frustumCulled=!1,P.renderOrder=2,P.name="aircraft",t.add(P);let g=i.map((fe,be)=>({spec:fe,i:be,p0:x(),fwd:new e.Vector3(0,0,-1),lam0:cn(fe.D),pos:x(),a:0})),h={pos:x(),look:x(),up:x(),fov:38},G=x(),J=x(),Ae=x(),R=x(),y=x(),E=(fe,be)=>{let U=fe*Math.PI/180;return ec(Math.sin(U),-Math.cos(U),be).normalize()};function Me(fe,be){for(let U of g){let le=U.spec;fe(le.D,h),G.copy(h.look).sub(h.pos).normalize(),J.crossVectors(G,h.up).normalize(),Ae.crossVectors(J,G);let ge=Math.tan(h.fov*Math.PI/360),me=ge*be;if(R.copy(G).addScaledVector(J,le.nx*me).addScaledVector(Ae,le.ny*ge).normalize(),U.p0.copy(h.pos).addScaledVector(R,le.r!=null?le.r:(le.alt-h.pos.y)/R.y),le.hdg!=null)E(le.hdg,U.fwd);else{let Te=le.turn*Math.PI/180;y.copy(Ae).setY(0).normalize(),U.fwd.copy(J).setY(0).normalize().multiplyScalar(Math.cos(Te)).addScaledVector(y,Math.sin(Te)).normalize()}}}function _(fe,be,U){let le=fe.spec,ge=((U/le.T+I.uPh.value[fe.i]*3.7)%1+1)%1;return fe.pos.copy(fe.p0).addScaledVector(fe.fwd,le.v*(be-fe.lam0)+le.drift*(2*ge-1)),mr(ge,0,.07)*(1-mr(ge,.93,1))}let $=0;function Be({lam:fe,t:be,sinE:U,proj:le,pr:ge=1}){if($=mr(-U,-.035,.03)*(1-mr(fe,cn(6e4),cn(25e4))),P.visible=$>.001,!P.visible){for(let me of g)me.a=0;return $}return I.uT.value=be,I.uProj.value=le,I.uMin.value=3*ge,I.uMax.value=96*ge,g.forEach((me,Te)=>{me.a=$*_(me,fe,be),I.uC.value[Te].copy(me.pos),I.uF.value[Te].copy(me.fwd),I.uA.value[Te]=me.a}),$}function de(fe,be,U,le){let ge=g[fe],me=_(ge,be,U);return le.copy(ge.pos),me}function ke(){t.remove(P),F.dispose(),L.dispose()}return{points:P,layout:Me,update:Be,at:de,fleet:g,dispose:ke}}var io=.46,Ht=.4,ka=.6;function Js({THREE:e}){let t=(ie,De,Oe)=>new e.Vector3(ie,De,Oe),r=Math.PI/180,i=t(0,1,0),o=11.25,c=-52,A=17.5,w=-22,F=11.8,x=18,I=11.65,L=-.7,P=.018,g=54,h=-.745,G=-.725,J=-.66,Ae=-.45,R=-.9,y=-.16,E=25,Me=.65,_=-35*r,$=.19,Be=.002,de=t(-.6543,.2642,-.7086),ke=t(.5744,-.4358,-.6929),fe=2,be=t(-1,.22,-.55).normalize(),U=t(0,0,0),le=t(0,1,0).addScaledVector(be,-be.y).normalize(),ge=U.clone().addScaledVector(be,-23).addScaledVector(le,10.4),me=ge.clone().addScaledVector(be,60).addScaledVector(le,-9),Te=t(.0106681,.002613,.0218856),Qe=Te.clone().normalize(),ue=Te.length(),Ve=t(25.216,6.526,17.498),We=Ve.clone().negate().normalize(),Ce=We.clone().cross(i).normalize(),Xe=Ce.clone().cross(We),He=(ie,De)=>t().addScaledVector(We,De*Math.sin(ie*r)).addScaledVector(Xe,De*Math.cos(ie*r)),ve=(ie,De=t())=>De.set(0,0,0).addScaledVector(We,Math.cos(ie*r)).addScaledVector(Xe,Math.sin(ie*r)),N=ie=>Math.atan2(ie.dot(Xe),ie.dot(We))/r,C=4,M=480,m=ve(C).multiplyScalar(M),T=(ie,De,Oe)=>t(ie,De,Oe).add(m),ee=t(70,20,100),z=t(ee.x,0,ee.z).normalize(),ce=ee.clone().cross(i).normalize(),k=(ie,De)=>z.clone().multiplyScalar(ie*Math.cos(De*r)).addScaledVector(i,ie*Math.sin(De*r)).add(m),d=T(70,20,100),B=k(49.5,10.6),W=k(41.67,11.8),Z=W.clone().sub(m),j=Z.length();Z.normalize();let ae=E*r,we=Math.sin(ae),xe=i.clone().addScaledVector(Z,-Z.y).normalize(),he=t(),ze=t(),pe=t();{let ie=Ie=>(he.copy(Z).multiplyScalar(Ie).addScaledVector(xe,Math.sqrt(1-Ie*Ie)),pe.copy(Z).multiplyScalar(j).addScaledVector(he,-(6+Me)),pe.dot(he)/pe.length()-we),De=-.95,Oe=.95;for(let Ie=0;Ie<60;Ie++){let Je=(De+Oe)/2;ie(Je)<0?De=Je:Oe=Je}ie((De+Oe)/2),pe.normalize().negate(),ze.copy(m).addScaledVector(he,6+Me)}let et=W.distanceTo(ze),Ee=W.clone().addScaledVector(pe,.55*et),lt=new e.Quaternion().setFromAxisAngle(ee.clone().normalize(),_),xt=(ie,De)=>De.setFromAxisAngle(i,$+ie*Be).premultiply(lt),Dt=He(0,o),wt=He(x,I),Vt=m.clone().sub(wt).normalize(),Gt=m.clone().addScaledVector(m.clone().negate().normalize().lerp(ee.clone().normalize(),.62).normalize(),270),Mt=(ie,De)=>ie.addScaledVector(De,-ie.dot(De)).normalize(),te=t(-.13013639750678707,.2577593941984025,.9574051455608686),Le=He(c,A),tt=Ve.clone().addScaledVector(Mt(te.clone(),Ce).add(Le.clone().sub(Ve).normalize()).normalize(),1.5),ot=[[-1,ge,Qe],[-.9,Ve,te],[null,tt,null],[null,Le,null],[null,He(w,F),null],[null,Dt,We.clone()],[null,wt,Vt],[null,wt.clone().addScaledVector(Vt,70),Vt],[null,Gt,null],[0,d,null],[.16,B,null],[.34,W,pe],[Ht,Ee,pe],[io,ze,pe]],$e=ot.length,Ze=ot.map(ie=>ie[1]),n=[];for(let ie=0;ie<$e;ie++){if(ot[ie][2]){n.push(ot[ie][2].clone());continue}let De=ie>0?Ze[ie].clone().sub(Ze[ie-1]).normalize():t(),Oe=ie<$e-1?Ze[ie+1].clone().sub(Ze[ie]).normalize():t();n.push(De.add(Oe).normalize())}Mt(n[2],Ce),Mt(n[9],ce);let u=Ze.slice(0,-1).map((ie,De)=>ie.distanceTo(Ze[De+1])),O=new e.Curve;O.getPoint=(ie,De=new e.Vector3)=>{let Oe=Math.min(Math.max(ie,0),1)*($e-1),Ie=Math.min($e-2,Math.floor(Oe)),Je=Oe-Ie,Ot=Je*Je,vt=Ot*Je,Tt=u[Ie];return De.copy(Ze[Ie]).multiplyScalar(2*vt-3*Ot+1).addScaledVector(n[Ie],(vt-2*Ot+Je)*Tt).addScaledVector(Ze[Ie+1],3*Ot-2*vt).addScaledVector(n[Ie+1],(vt-Ot)*Tt)},O.arcLengthDivisions=($e-1)*800;let b=O.getLengths(),v=ie=>{let De=ie*(b.length-1),Oe=Math.floor(De);return Oe>=b.length-1?b[b.length-1]:b[Oe]+(b[Oe+1]-b[Oe])*(De-Oe)},X=Ze.map((ie,De)=>v(De/($e-1))),p=[[-1,0,ue,-3e-5],[-.9,1,.0022,0],[L,5,P,0],[0,9,.075,-4e-5],[.16,10,.012,-1e-5],[.34,11,.006,0],[Ht,12,.11,-1e-4],[io,13,.04,-1e-4]],Y=[[2.181,-1],[2.781,-.9],[3.481,-.64],[4.25,-.15],[4.75,0],[8.5,.26],[10.5,.62],[13.5,.9],[15,1.12]],oe=tr(Y),q=p.length,Q=new Float64Array(q),Ne=new Float64Array(q),ct=new Float64Array(q),Ue=new Float64Array(q),Fe=null,K=0,se=1,ne=ie=>{let De=K,Oe=se;for(let Ie=0;Ie<40;Ie++){let Je=(De+Oe)/2;Fe(Je)<ie?De=Je:Oe=Je}return(De+Oe)/2},ht=(ie,De,Oe)=>(ie(De+Oe)-ie(De-Oe))/(2*Oe);function kt({S:ie,yE:De,y1:Oe,vh:Ie=900}){Fe=ie,K=De,se=Oe;let Je=Y[0][0],Ot=Y[Y.length-1][0];for(let vt=0;vt<q;vt++){let Tt=p[vt][0];Q[vt]=Tt<=-1?De:ne(Tt);let eo=1;if(Tt>-1){let it=Je,St=Ot;for(let to=0;to<50;to++){let bo=(it+St)/2;oe(bo)<Tt?it=bo:St=bo}eo=ht(ie,Q[vt],.5)*Ie/Math.max(1e-9,ht(oe,(it+St)/2,1e-4))}ct[vt]=p[vt][2]*eo,Ue[vt]=p[vt][3]*eo*eo}for(let vt=0;vt<q-1;vt++){let Tt=Q[vt+1]-Q[vt],eo=ct[vt],it=ct[vt+1],St=Ue[vt]*Tt,to=Ue[vt+1]*Tt;Ne[vt]=(X[p[vt+1][1]]-X[p[vt][1]])/Tt-((eo+it)/2+(St-to)/12)}}function Yt(ie){if(ie<=Q[0])return 0;if(ie>=Q[q-1])return X[p[q-1][1]];let De=0;for(;ie>Q[De+1];)De++;let Oe=Q[De+1]-Q[De],Ie=(ie-Q[De])/Oe,Je=Ie*Ie,Ot=Je*Ie,vt=Ot*Ie,Tt=ct[De],eo=ct[De+1],it=Ue[De]*Oe,St=Ue[De+1]*Oe,to=Tt*(Ie-Ot+vt/2)+it*(Je/2-2*Ot/3+vt/4)+eo*(Ot-vt/2)+St*(vt/4-Ot/3)+Ne[De]*Ot*(10-15*Ie+6*Je);return X[p[De][1]]+Oe*to}let Ut=[0,1,2].map(ie=>on([-1,-.9],[me.getComponent(ie),U.getComponent(ie)],[0,0])),qt=ie=>Jt(Lt((ie+.9)/(h+.9))),mo=ie=>Jt(Lt((ie+.9)/(J+.9))),Lo=ie=>Jt(Lt((ie-G)/(Ae-G))),V=.34,H=Ht-.005,ye=on([-1,-.9,L,-.5,-.25,0,.16,.34,Ht,io],[38,48,g,38,31,30,30,32,42,52],[0,0,null,null,null,null,null,null,null,null]),je=31.26,Pe=de,ut=ke,Ft=fe,Rt=(ie,De)=>{let Oe=ie+1,Ie=Oe<.08?Oe*Oe/.16:Oe-.04,Je=Ft*(Ie-.06);return De.copy(Pe).multiplyScalar(je*Math.cos(Je)).addScaledVector(ut,je*Math.sin(Je)).add(U)},zt=ie=>1+15*(1-Jt(Lt((ie-R)/(y-R)))),Ct=ie=>Jt(Lt((ie+.9)/.04))*(1-Jt(Lt((ie-J)/.06))),It=ie=>Jt(Lt((ie+.06)/.06));function Ke(ie,De,Oe){let Ie=De.length()-10;Oe.multiplyScalar(Lt((Ie-1)/6));let Je=Ct(ie),Ot=It(ie);return Je>0&&Oe.addScaledVector(Ce,-Je*Oe.dot(Ce)),Ot>0&&Oe.addScaledVector(ce,-Ot*Oe.dot(ce)),Oe}let qe=t(),Bt=t();function vo(ie,De,Oe,Ie){let Je=Math.min(Math.max(ie,-1),io),Ot=Je<=-1?Q[0]:Je>=io?Q[q-1]:ne(Je),vt=Yt(Ot);if(O.getPoint(O.getUtoTmapping(0,Math.max(0,Math.min(b[b.length-1],vt))),De),Je<=-.9)Oe.set(Ut[0](Je),Ut[1](Je),Ut[2](Je));else if(Je>=Ae)Oe.copy(m);else{let eo=qt(Je),it=De.length(),St=Math.log(it+(Math.sqrt(Math.max(0,it*it-100))-it)*eo),to=Lo(Je),bo=Math.exp(St+(Math.log(m.distanceTo(De))-St)*to);Je>=J?Oe.copy(m).sub(De).normalize().multiplyScalar(bo).add(De):Oe.copy(De).add(ve(mo(Je)*N(Bt.copy(m).sub(De)),Bt).multiplyScalar(bo))}let Tt=Jt(Lt((Je-V)/(H-V)));return Tt>0&&Oe.lerp(qe.copy(De).addScaledVector(pe,40),Tt),Ie&&Ie.set(0,1,0),ye(Je)}return{toSun:be,EARTH:U,MARS:m,C0:ge,L0:me,P1:Ve,H2:W,EN1:he,ENP:ze,LCA:pe,PN:Ce,QN:ce,CA:io,E0:Ht,E1:ka,MOON_R:je,layout:kt,spaceCam:vo,moonAt:Rt,marsFar:zt,marsQ:xt,drift:Ke}}var nc=.45,qo=(e,t,r)=>Jt(Lt((e-t)/(r-t)));function un(e,t,r){if(!(r<1))return t;let i=1-(1-nc)*qo(e,-.86,-.74),o=Math.min(2.2,(1.12/r)**i),c=qo(e,-1,-.9);return 2*Math.atan(Math.tan(t*Math.PI/360)*(1+c*(o-1)))*180/Math.PI}function fn(e,t){let r=1-qo(t,.6,.8);if(r<=0)return 0;let i=qo(e,-1,-.93)*(1-qo(e,-.84,-.74)),o=qo(e,.5,.6)*(1-qo(e,.88,.98));return r*(.2*i+.14*o)}function Rs({high:e=!0,rockets:t=!0}={}){let r=(()=>{let h=7;return()=>(h=h*16807%2147483647)/2147483647})(),i=[62,132,204],o=8,c={land:[[55,-150],[15,-168]],build:[-25,-100]},A=[{x:0,z:0,r:20,bt:.02,kind:"hub"}],w=[];for(let h=0;h<4;h++){let G=Math.PI/8+h*Math.PI/2;A.push({x:Math.cos(G)*96,z:Math.sin(G)*96,r:15,bt:.26+h*.08,kind:"outer"}),w.push({a:G,r0:19,len:62,y:2.6,radius:2.4,bt:.12+h*.07})}let F=(h,G)=>Math.abs(((h-G)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI),x=[],I=[];for(let h=34;h<238;h+=14){let G=h*.11;for(;G<h*.11+Math.PI*2-.05;){let J=Math.min(6.6,2.6+r()*3.2+5*Math.exp(-h/70)),Ae=Math.cos(G)*h,R=Math.sin(G)*h,y=[...Array(o)].some((_,$)=>F(G,$*Math.PI/4)*h<J+4),E=h<86&&w.some(_=>F(G,_.a)*h<J+3.5);if(!(y||E||i.some(_=>Math.abs(h-_)<J+3.5)||A.some(_=>Math.hypot(Ae-_.x,R-_.z)<_.r+J+3))&&r()>.1){let _=.06+h/238*.58+r()*.08;h>175&&r()<.28?I.push({x:Ae,z:R,w:8+r()*4,d:5,h:2.5+r()*2.5,rot:G,bt:_}):x.push({x:Ae,z:R,r:J,ys:.72+r()*.35,rot:r()*6.28,bt:_,seed:r()*50})}G+=(2*J+2.6)/h}}let L=[...x].sort((h,G)=>h.bt-G.bt);e||L.forEach((h,G)=>h.skip=G%2===1),t&&L.forEach(h=>{(c.land.some(([G,J])=>Math.hypot(h.x-G,h.z-J)<h.r+16)||Math.hypot(h.x-c.build[0],h.z-c.build[1])<h.r+30)&&(h.skip=!0)});let P=(h,G)=>{let J=Math.sin(h*.1271+G*.3117+1.7)*43758.5453;return J-Math.floor(J)};x.forEach(h=>{let G=P(h.x,h.z);h.type=G<.26?0:G<.56?1:G<.8?2:3,h.h=h.r*h.ys});let g=[];for(let h=262;h<345;h+=4.2)for(let G=.25;G<1.35;G+=3.2/h)g.push({x:Math.cos(G)*h,z:Math.sin(G)*h,bt:.22+(h-262)/83*.22+(G-.25)*.12});return{units:"m, colony space (+y up); bt = build start in city progress 0..1",rings:i.map(h=>({r:h,bt:.02+h/236*.55})),avenues:[...Array(o)].map((h,G)=>({a:G*Math.PI/4,r0:20,r1:250,bt:0})),domes:A,tubes:w,habs:x.filter(h=>!h.skip),fabs:I,solar:{r0:262,r1:345,a0:.25,a1:1.35,panel:[3,2.2],tilt:.5,cells:g},oldPad:{x:Math.cos(-.55)*300,z:Math.sin(-.55)*300,r:26},ships:c.land.map(([h,G])=>({x:h,z:G})),buildPad:{x:c.build[0],z:c.build[1],r:16.5,tower:{x:c.build[0]-12,z:c.build[1]+10}}}}var zo=`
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
`,_s=`
float habLit(float h, float j){ float t0 = 0.03 + 0.6 * fract(h * 13.7 + j); return smoothstep(t0, t0 + 0.04, night) * (0.55 + 0.45 * night); }
`,Fa=_s,Xo=`#include <lights_fragment_maps>
  iblIrradiance *= 1. - 0.9 * night; radiance *= 1. - 0.9 * night;`;function Hs({THREE:e,renderer:t,sunDir:r,night:i=0}){let o=(r?r.clone():new e.Vector3(-.95,.24,-.21)).normalize(),c=new e.Scene,A=new e.SphereGeometry(10,64,32),w=new e.ShaderMaterial({side:e.BackSide,depthWrite:!1,uniforms:{sunDir:{value:o},night:{value:i}},vertexShader:"varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform vec3 sunDir; uniform float night; varying vec3 vD;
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
    }`});c.add(new e.Mesh(A,w));let F=new e.PMREMGenerator(t),x=F.fromScene(c,0,.1,100);return F.dispose(),A.dispose(),w.dispose(),x.texture.userData.renderTarget=x,x.texture}function Es({THREE:e,renderer:t,envMap:r=null,frameDetail:i="high"}={}){let o=e.Vector3,c={value:0},A={},w=[];function F(n){let u=[],O=[],b={};for(let q in n)b[q]=[];let v=new o,X=new o,p=new o,Y=(q,Q,Ne,ct)=>{u.push(q.x,q.y,q.z),O.push(Q.x,Q.y,Q.z);for(let Ue in n){let Fe=n[Ue],K=Ne[Ue];if(typeof K=="function"&&(K=K(q,Q)),K===void 0&&(K=Fe===1?0:[0,0,0]),Fe===1)b[Ue].push(Array.isArray(K)?K[ct]:K);else{let se=Array.isArray(K[0])?K[ct]:K;for(let ne=0;ne<Fe;ne++)b[Ue].push(se[ne]||0)}}},oe={tri(q,Q,Ne,ct={},Ue=null,Fe=null){v.subVectors(Q,q),X.subVectors(Ne,q),p.crossVectors(v,X).normalize();let K=[0,1,2];Ue&&p.dot(Ue)<0&&(K=[0,2,1],p.negate());let se=[q,Q,Ne];for(let ne of K)Y(se[ne],Fe?Fe[ne]:p,ct,ne)},quad(q,Q,Ne,ct,Ue={},Fe=null){oe.tri(q,Q,Ne,Ue,Fe),oe.tri(q,Ne,ct,Ue,Fe)},box(q,Q,Ne,ct,Ue,Fe,K={},se=!0){let ne=new e.BoxGeometry(ct,Ue,Fe);ne.translate(q,Q,Ne),oe.geo(ne,K,se?ht=>ht.y<-.5:null),ne.dispose()},geo(q,Q={},Ne=null,ct=!1){let Ue=q.index?q.toNonIndexed():q,Fe=Ue.attributes.position,K=Ue.attributes.normal,se=new o,ne=new o,ht=new o,kt=new o,Yt=new o,Ut=new o;for(let qt=0;qt<Fe.count;qt+=3)se.fromBufferAttribute(Fe,qt),ne.fromBufferAttribute(Fe,qt+1),ht.fromBufferAttribute(Fe,qt+2),kt.fromBufferAttribute(K,qt),Yt.fromBufferAttribute(K,qt+1),Ut.fromBufferAttribute(K,qt+2),!(Ne&&Ne(kt.clone().add(Yt).add(Ut).normalize()))&&(ct?(v.subVectors(ne,se),X.subVectors(ht,se),p.crossVectors(v,X).normalize(),Y(se,p,Q,0),Y(ne,p,Q,1),Y(ht,p,Q,2)):(Y(se,kt,Q,0),Y(ne,Yt,Q,1),Y(ht,Ut,Q,2)));Ue!==q&&Ue.dispose()},build(){let q=new e.BufferGeometry;q.setAttribute("position",new e.Float32BufferAttribute(u,3)),q.setAttribute("normal",new e.Float32BufferAttribute(O,3));for(let Q in n)q.setAttribute(Q,new e.Float32BufferAttribute(b[Q],n[Q]));return q.computeBoundingSphere(),q.computeBoundingBox(),q}};return oe}let x=n=>(n.index?n.index.count:n.attributes.position.count)/3,I=(n=>()=>(n=n*16807%2147483647)/2147483647)(11);function L(n){let u=new e.IcosahedronGeometry(1,n-1),O=(1+Math.sqrt(5))/2;u.applyQuaternion(new e.Quaternion().setFromUnitVectors(new o(-1,O,0).normalize(),new o(0,1,0)));let b=u.attributes.position,v=[],X=new Map,p=[],Y=new Map,oe=q=>{let Q=`${Math.round(q.x*1e4)},${Math.round(q.y*1e4)},${Math.round(q.z*1e4)}`,Ne=X.get(Q);return Ne===void 0&&(Ne=p.length,p.push(q.clone()),X.set(Q,Ne)),Ne};for(let q=0;q<b.count;q+=3){let Q=[0,1,2].map(Ue=>{let Fe=new o().fromBufferAttribute(b,q+Ue);return Math.abs(Fe.y)<1e-4&&(Fe.y=0),Fe}),Ne=Q[0].clone().add(Q[1]).add(Q[2]).divideScalar(3);if(Ne.y<=1e-4)continue;new o().subVectors(Q[1],Q[0]).cross(new o().subVectors(Q[2],Q[0])).dot(Ne)<0&&Q.reverse();let ct=Q.map(oe);v.push({v:Q,c:Ne});for(let Ue=0;Ue<3;Ue++){let Fe=ct[Ue],K=ct[(Ue+1)%3],se=Fe<K?Fe+"_"+K:K+"_"+Fe;Y.has(se)||Y.set(se,[Fe,K])}}return u.dispose(),{faces:v,verts:p,edges:[...Y.values()]}}function P(n,u,O,b,v,X,p,Y,oe=!1){let q=u.clone().multiplyScalar(b),Q=O.clone().multiplyScalar(b),Ne=Q.clone().sub(q).normalize(),ct=q.clone().add(Q).normalize(),Ue=new o().crossVectors(Ne,ct).normalize(),Fe=new o().crossVectors(Ue,Ne).normalize(),K=oe?[Fe.clone().multiplyScalar(-p).addScaledVector(Ue,v),Fe.clone().multiplyScalar(X),Fe.clone().multiplyScalar(-p).addScaledVector(Ue,-v)]:[Fe.clone().multiplyScalar(-p).addScaledVector(Ue,v),Fe.clone().multiplyScalar(X).addScaledVector(Ue,v*.5),Fe.clone().multiplyScalar(X).addScaledVector(Ue,-v*.5),Fe.clone().multiplyScalar(-p).addScaledVector(Ue,-v)];for(let se=0;se<K.length-1;se++)n.quad(q.clone().add(K[se]),Q.clone().add(K[se]),Q.clone().add(K[se+1]),q.clone().add(K[se+1]),Y,K[se].clone().add(K[se+1]))}function g(n,u,O,b,v,X,p=4){let Y=u.clone().normalize(),oe=Y.clone().multiplyScalar(O-.004),q=new o(0,1,0);Math.abs(Y.y)>.9&&q.set(1,0,0),q.cross(Y).normalize();let Q=Y.clone().cross(q),Ne=Y.clone().multiplyScalar(O+v),ct=I()*6.28,Ue=[...Array(p)].map((Fe,K)=>{let se=ct+K/p*Math.PI*2;return oe.clone().addScaledVector(q,Math.cos(se)*b).addScaledVector(Q,Math.sin(se)*b)});for(let Fe=0;Fe<p;Fe++)n.tri(Ue[Fe],Ue[(Fe+1)%p],Ne,X,Y)}let h=(n,u)=>n.clone().add(new o(I()-.5,I()-.5,I()-.5).multiplyScalar(u)).normalize(),G=[[1,0,0],[0,1,0],[0,0,1]];function J(n,u,O){return n.onBeforeCompile=b=>{b.uniforms.night=c,O(b),b.fragmentShader=b.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        { vec3 dnx = dFdx(normal), dny = dFdy(normal); float k = min(.18, 2. * max(dot(dnx, dnx), dot(dny, dny))); roughnessFactor = sqrt(roughnessFactor * roughnessFactor + k); }`)},n.customProgramCacheKey=()=>"hab-"+u,w.push(n),n}function Ae(n,u,O){let b=new e.MeshDepthMaterial({depthPacking:e.RGBADepthPacking});return b.onBeforeCompile=v=>{v.vertexShader=u+zo+v.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
`+O)},b.customProgramCacheKey=()=>"habdepth-"+n,b}let R=L(4),y=.995,E=.9,Me=.985,_=n=>[1-n.y,Math.min(1,Math.abs(n.y-.36)*2.6),I()],$=F({sel:3,bary:3,kind:1}),Be=F({sel:3,bary:3,kind:1}),de=F({sel:3,bary:3,kind:1}),ke=F({sel:3,bary:3,kind:1}),fe=n=>n.clone().normalize(),be=(n,u)=>n.clone().addScaledVector(u,1).normalize(),U=[[.5,.5,0],[0,.5,.5],[.5,0,.5]];R.faces.forEach(n=>{let u=n.v.map(p=>n.c.clone().lerp(p,E).multiplyScalar(y)),O=_(n.c),b=h(n.c.clone().normalize(),.03).sub(n.c.clone().normalize());$.tri(u[0],u[1],u[2],{sel:O,bary:G,kind:0},n.c,u.map(fe)),Be.tri(u[0],u[1],u[2],{sel:O,bary:G,kind:0},n.c,u.map(p=>be(fe(p),b)));let v=[[0,1],[1,2],[0,2]].map(([p,Y])=>u[p].clone().add(u[Y]).normalize().multiplyScalar(y*.997)),X=[[u[0],v[0],v[2],[G[0],U[0],U[2]]],[v[0],u[1],v[1],[U[0],G[1],U[1]]],[v[2],v[1],u[2],[U[2],U[1],G[2]]],[v[0],v[1],v[2],[U[0],U[1],U[2]]]];for(let[p,Y,oe,q]of X)de.tri(p,Y,oe,{sel:O,bary:q,kind:0},n.c,[p,Y,oe].map(fe)),ke.tri(p,Y,oe,{sel:O,bary:q,kind:0},n.c,[p,Y,oe].map(Q=>be(fe(Q),b)))});for(let n of[de,$]){let u=[[.2,0]];for(let p=0;p<=6;p++){let Y=p/6*Math.PI;u.push([.2*Math.cos(Y),.2+.2*Math.sin(Y)])}u.push([-.2,0]);let O=.7,b=1.2,v=(p,[Y,oe])=>new o(p,oe,Y);for(let p=0;p<u.length-1;p++){let Y=[(u[p][0]+u[p+1][0])/2,(u[p][1]+u[p+1][1])/2-.15];n.quad(v(O,u[p]),v(b,u[p]),v(b,u[p+1]),v(O,u[p+1]),{kind:1,bary:[.3,.3,.3]},new o(0,Y[1],Y[0]))}let X=new o(b,.17,0);for(let p=0;p<u.length;p++)n.tri(X,v(b,u[p]),v(b,u[(p+1)%u.length]),{kind:1,bary:[.3,.3,.3]},new o(1,0,0));n.quad(new o(b+.006,.02,.11),new o(b+.006,.02,-.11),new o(b+.006,.31,-.11),new o(b+.006,.31,.11),{kind:2,bary:[.3,.3,.3]},new o(1,0,0)),n.quad(new o(b+.01,.2,.05),new o(b+.01,.2,-.05),new o(b+.01,.27,-.05),new o(b+.01,.27,.05),{kind:3,bary:[.3,.3,.3]},new o(1,0,0)),n.quad(new o(.98,.18,.203),new o(1.06,.18,.203),new o(1.06,.26,.203),new o(.98,.26,.203),{kind:3,bary:[.3,.3,.3]},new o(0,0,1))}let le=$.build(),ge=Be.build(),me=de.build(),Te=ke.build(),Qe=F({kind:1}),ue=F({kind:1}),Ve=i==="low";R.edges.forEach(([n,u])=>P(Qe,R.verts[n],R.verts[u],Me,.017,.019,.014,{kind:0},Ve)),R.verts.forEach(n=>g(Qe,n,Me,.03,.03,{kind:1},Ve?3:4));for(let n of[ue,Qe]){let u=new e.CylinderGeometry(.075,.085,.05,8,1,!1);u.translate(0,Me+.02,0),n.geo(u,{kind:4},X=>X.y<-.5,!0),u.dispose();let O=.3,b=Math.sqrt(1-O*O)*Me;n.box(O,b+.17,.05,.016,.36,.016,{kind:2});let v=new e.ConeGeometry(.09,.04,9,1,!0);v.rotateX(Math.PI),v.rotateZ(-.9),v.translate(O+.03,b+.3,.05),n.geo(v,{kind:2},null,!0),v.dispose(),n.box(O,b+.36,.05,.03,.03,.03,{kind:3}),n.box(1.2/1.015+.012,.345/1.015,0,.03,.025,.06,{kind:5})}let We=Qe.build(),Ce=ue.build(),Xe=`#ifdef HAB_FAR
      { float re = min(min(vBary.x, vBary.y), vBary.z), fw = max(fwidth(re), 1e-4), w0 = 0.046;
        float rib = mix(1. - smoothstep(w0 - .5 * fw, w0 + .5 * fw, re), min(1., 5.4 * w0), smoothstep(.6 * w0, 2.5 * w0, fw));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55, .5, .44), rib * .85); habRib = rib; }
      #endif`,He=n=>J(new e.MeshStandardMaterial({color:16777215,roughness:.55,metalness:.08,envMap:r,envMapIntensity:.45}),n?"shell-far":"shell",u=>{u.vertexShader=`attribute vec3 sel; attribute vec3 bary; attribute float kind; varying vec3 vSel; varying vec3 vBary; varying float vKind; varying float vIh; varying float vY; varying float vFrac;
`+zo+u.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      float ih = habInstHash(), frac; vec3 hw; habType(ih, frac, hw);
      transformed *= kind < 0.5 ? step(frac, dot(hw, sel)) : habHasVest(ih);
      vSel = sel; vBary = bary; vKind = kind; vIh = ih; vY = position.y; vFrac = frac;`),u.fragmentShader=(n?`#define HAB_FAR
`:"")+`uniform float night; varying vec3 vSel; varying vec3 vBary; varying float vKind; varying float vIh; varying float vY; varying float vFrac; float habRib = 0.;
`+Fa+u.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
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
      ${Xe}
      }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor + 0.1 * (pr - 0.5), 0.22, max(solar, win));`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
      metalnessFactor = mix(metalnessFactor, 0.55, max(solar, win));`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1., 0.62, 0.3) * win * (0.15 + 2.6 * habLit(vIh, 0.));`).replace("#include <lights_fragment_maps>",Xo)}),ve=He(!1),N=He(!0),C=n=>J(new e.MeshStandardMaterial({color:16777215,roughness:.05,metalness:.92,envMap:r,envMapIntensity:1.5}),n?"glass-far":"glass",u=>{u.vertexShader=`attribute vec3 sel; attribute vec3 bary; attribute float kind; varying vec3 vSel; varying vec3 vBary; varying float vIh; varying float vY;
`+zo+u.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      float ih = habInstHash(), frac; vec3 hw; habType(ih, frac, hw);
      transformed *= 1. - step(frac, dot(hw, sel));
      vSel = sel; vBary = bary; vIh = ih; vY = position.y;`),u.fragmentShader=(n?`#define HAB_FAR
`:"")+`uniform float night; varying vec3 vSel; varying vec3 vBary; varying float vIh; varying float vY; float habRib = 0.;
`+Fa+u.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      float pr = fract(vSel.z * 23.7 + vIh * 3.3), edge = min(min(vBary.x, vBary.y), vBary.z), mull = 1. - smoothstep(0.03, 0.07, edge);
      diffuseColor.rgb = mix(mix(vec3(0.30, 0.34, 0.39), vec3(0.42, 0.33, 0.24), step(0.62, pr)), vec3(0.2, 0.19, 0.18), mull);
      ${Xe}
      mull = max(mull, habRib);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor + 0.05 * pr, 0.55, mull);
      roughnessFactor = max(roughnessFactor, 0.05 + 0.25 * smoothstep(40., 300., length(vViewPosition))); // distance floor: far facets stop sparkling`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
      metalnessFactor = mix(metalnessFactor, 0.4, mull);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      float on = 0.45 + 0.55 * step(0.3, fract(vIh * 11.3)), lit = 0.35 + 0.65 * step(0.38, fract(pr * 5.7 + vIh));
      totalEmissiveRadiance += vec3(1., 0.56, 0.24) * habLit(vIh, floor(pr * 4.) * 0.17) * on * lit * (1. - mull) * (0.7 + 0.9 * (1. - vY)) * 1.7;`).replace("#include <lights_fragment_maps>",Xo)}),M=C(!1),m=C(!0);M.userData.night=c;let T=J(new e.MeshStandardMaterial({color:12761517,roughness:.38,metalness:.55,envMap:r,envMapIntensity:.7}),"frame",n=>{n.vertexShader=`attribute float kind; varying float vKind; varying float vHs;
`+zo+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      float ih = habInstHash();
      transformed *= kind > 1.5 && kind < 3.5 ? habHasAnt(ih) : (kind > 4.5 ? habHasVest(ih) : 1.);
      vKind = kind;
      #ifdef USE_INSTANCING
        vHs = length(instanceMatrix[0].xyz);
      #else
        vHs = length(modelMatrix[0].xyz);
      #endif`),n.fragmentShader=`uniform float night; varying float vKind; varying float vHs;
`+n.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      float lamp = step(2.5, vKind) * (1. - step(3.5, vKind)) + step(4.5, vKind);
      diffuseColor.rgb *= vKind > 0.5 && vKind < 1.5 ? 0.62 : (vKind > 3.5 && vKind < 4.5 ? 0.5 : 1.);
      // struts/hubs narrower than a pixel: blend toward the shell's colour and finish so they stop shimmering
      float thin = (1. - clamp(0.034 * vHs / max(length(fwidth(vViewPosition)), 1e-5), 0., 1.)) * step(vKind, 1.5);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.58, 0.54), thin * 0.7);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor, 0.6, thin);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
      metalnessFactor = mix(metalnessFactor, 0.1, thin);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += (vKind < 4. ? vec3(1., 0.15, 0.08) : vec3(1., 0.8, 0.55)) * lamp * (0.4 + 4. * night);`).replace("#include <lights_fragment_maps>",Xo)}),ee=Ae("shell",`attribute float kind;
`,"transformed *= kind < 0.5 ? 1. : habHasVest(habInstHash());"),z=Ae("frame",`attribute float kind;
`,"float ih0 = habInstHash(); transformed *= kind > 1.5 && kind < 3.5 ? habHasAnt(ih0) : (kind > 4.5 ? habHasVest(ih0) : 1.);"),ce=n=>{let u=[[0,.5,0],[.9,.5,0],[1,.5,1],[1.035,.47,1],[1.08,.42,2],[1.16,.29,2],[1.24,.13,2],[1.31,.03,2],[1.37,0,3]],O=[],b=[],v=[],X=(K,se,ne)=>{let ht=Math.sin(K*12.9898+se*78.233+ne*37.719)*43758.5453;return ht-Math.floor(ht)};for(let K=0;K<u.length;K++)for(let se=0;se<=n;se++){let ne=se%n,ht=ne/n*Math.PI*2,[kt,Yt,Ut]=u[K],qt=Ut===2?X(ne,K,1)-.5+.6*(Math.sin(ht*3+1.3)*.5):0,mo=kt+qt*.05,Lo=Math.max(0,Yt+(Ut===2?(X(ne,K,2)-.5)*.07+qt*.03:0));O.push(Math.cos(ht)*mo,Lo,Math.sin(ht)*mo);let V=X(ne,K,3),H=Ut===0?[.5+V*.03,.42+V*.03,.35+V*.02]:Ut===1?[.36,.32,.28]:Ut===2?[.4+V*.1,.18+V*.05,.085+V*.025]:[.38,.17,.08];b.push(...H)}for(let K=0;K<u.length-1;K++)for(let se=0;se<n;se++){let ne=K*(n+1)+se,ht=ne+n+1;v.push(ne,ne+1,ht,ne+1,ht+1,ht)}let p=new e.BufferGeometry;p.setAttribute("position",new e.Float32BufferAttribute(O,3)),p.setAttribute("color",new e.Float32BufferAttribute(b,3)),p.setIndex(v),p.computeVertexNormals();let Y=p.toNonIndexed(),oe=F({color:3,kind:1}),q=Y.attributes.color,Q=Y.attributes.position,Ne=Y.attributes.normal,ct=new o,Ue=new o,Fe=new o;for(let K=0;K<Q.count;K+=3)ct.fromBufferAttribute(Q,K),Ue.fromBufferAttribute(Q,K+1),Fe.fromBufferAttribute(Q,K+2),!(ct.distanceTo(Ue)<1e-6||Ue.distanceTo(Fe)<1e-6||ct.distanceTo(Fe)<1e-6)&&oe.tri(ct,Ue,Fe,{color:[0,1,2].map(se=>[q.getX(K+se),q.getY(K+se),q.getZ(K+se)]),kind:0},null,[0,1,2].map(se=>new o().fromBufferAttribute(Ne,K+se)));p.dispose(),Y.dispose();for(let K=0;K<6;K++){let se=K/6*Math.PI*2+.26;oe.box(Math.cos(se)*1,.565,Math.sin(se)*1,.03,.13,.03,{color:[.25,.24,.23],kind:1})}return oe.build()},k=ce(30),d=ce(14),B=J(new e.MeshStandardMaterial({color:16777215,vertexColors:!0,roughness:.95,metalness:0}),"pad",n=>{n.vertexShader=`attribute float kind; varying float vKind; varying float vPY;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vKind = kind; vPY = position.y;`),n.fragmentShader=`uniform float night; varying float vKind; varying float vPY;
`+n.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1., 0.72, 0.42) * step(0.5, vKind) * step(0.6, vPY) * (0.3 + 5. * night);`)}),W=(()=>{let u=[],O=[],b=[],v=[[.95,.62],[1.3,.38],[1.75,0]];v.forEach(([p,Y])=>{for(let oe=0;oe<=30;oe++){let q=oe/30*Math.PI*2;u.push(Math.cos(q)*p,.025,Math.sin(q)*p),O.push(Y)}});for(let p=0;p<v.length-1;p++)for(let Y=0;Y<30;Y++){let oe=p*31+Y,q=oe+30+1;b.push(oe,oe+1,q,oe+1,q+1,q)}let X=new e.BufferGeometry;return X.setAttribute("position",new e.Float32BufferAttribute(u,3)),X.setAttribute("alpha",new e.Float32BufferAttribute(O,1)),X.setIndex(b),X.computeBoundingSphere(),X})(),Z=new e.ShaderMaterial({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{strength:{value:.75}},vertexShader:`attribute float alpha; varying float vA; void main(){ vA = alpha;
      #ifdef USE_INSTANCING
        vec4 p = modelMatrix * instanceMatrix * vec4(position, 1.);
      #else
        vec4 p = modelMatrix * vec4(position, 1.);
      #endif
      gl_Position = projectionMatrix * viewMatrix * p; }`,fragmentShader:"uniform float strength; varying float vA; void main(){ gl_FragColor = vec4(0.06, 0.025, 0.012, vA * vA * strength); }"}),j=(()=>{let n=F({kind:1,variant:1});n.box(0,.03,0,1.04,.06,1.06,{kind:6,variant:0});let u=.42,O=12,b=[...Array(O+1)].map((p,Y)=>{let oe=Y/O*Math.PI;return[.5*Math.cos(oe),u+.58*Math.sin(oe)]}),v=(p,Y,oe)=>new o(p,oe,Y);for(let p of[-1,1])n.quad(v(-.5,.5*p,.06),v(.5,.5*p,.06),v(.5,.5*p,u),v(-.5,.5*p,u),{kind:0,variant:1},new o(0,0,p));for(let p=0;p<O;p++){let[Y,oe]=b[p],[q,Q]=b[p+1],Ne=new o(0,(oe+Q)/2-u,(Y+q)/2);n.quad(v(-.5,Y,oe),v(.5,Y,oe),v(.5,q,Q),v(-.5,q,Q),{kind:0,variant:1},Ne)}for(let p of[-1,1]){n.quad(v(.5*p,-.5,.06),v(.5*p,.5,.06),v(.5*p,.5,u),v(.5*p,-.5,u),{kind:0,variant:1},new o(p,0,0));for(let Y=0;Y<O;Y++)n.tri(v(.5*p,0,u),v(.5*p,b[Y][0],b[Y][1]),v(.5*p,b[Y+1][0],b[Y+1][1]),{kind:0,variant:1},new o(p,0,0))}n.quad(v(.506,-.32,.06),v(.506,.32,.06),v(.506,.32,.66),v(.506,-.32,.66),{kind:1,variant:1},new o(1,0,0)),n.box(.51,.69,0,.012,.03,.7,{kind:3,variant:1});for(let p of[-1,1])n.quad(v(-.44,.506*p,.24),v(.44,.506*p,.24),v(.44,.506*p,.34),v(-.44,.506*p,.34),{kind:2,variant:1},new o(0,0,p));n.quad(v(.2,.507,.06),v(.3,.507,.06),v(.3,.507,.22),v(.2,.507,.22),{kind:1,variant:1},new o(0,0,1)),n.box(-.22,1.02,0,.12,.06,.16,{kind:3,variant:1}),n.box(.12,1.015,0,.08,.05,.1,{kind:3,variant:1}),n.box(-.38,.98,.12,.04,.09,.04,{kind:3,variant:1}),n.box(.515,.74,0,.012,.025,.06,{kind:4,variant:1}),n.box(0,.43,0,1,.74,1,{kind:0,variant:2});for(let[p,Y,oe,q]of[[0,.49,1,.025],[0,-.49,1,.025],[.49,0,.025,1],[-.49,0,.025,1]])n.box(p,.83,Y,oe,.06,q,{kind:0,variant:2});n.box(-.25,.86,.1,.18,.12,.3,{kind:3,variant:2}),n.box(.05,.84,-.18,.1,.08,.12,{kind:3,variant:2});let X=new e.PlaneGeometry(.34,.5);X.rotateX(-Math.PI/2),X.rotateZ(.25),X.translate(.28,.86,.05),n.geo(X,{kind:5,variant:2},null,!0),X.dispose(),n.quad(v(.504,-.22,.06),v(.504,.22,.06),v(.504,.22,.56),v(.504,-.22,.56),{kind:1,variant:2},new o(1,0,0));for(let p of[-1,1])n.quad(v(-.45,.504*p,.46),v(.45,.504*p,.46),v(.45,.504*p,.6),v(-.45,.504*p,.6),{kind:2,variant:2},new o(0,0,p));return n.quad(v(-.504,-.4,.46),v(-.504,.4,.46),v(-.504,.4,.6),v(-.504,-.4,.6),{kind:2,variant:2},new o(-1,0,0)),n.box(.512,.6,0,.012,.025,.06,{kind:4,variant:2}),n.build()})(),ae=`attribute float kind; attribute float variant;
`,we="float shv = fract(habInstHash() * 5.7) < 0.55 ? 1. : 2.; transformed *= (variant < 0.5 || abs(variant - shv) < 0.5) ? 1. : 0.;",xe=J(new e.MeshStandardMaterial({color:16777215,roughness:.62,metalness:.18,envMap:r,envMapIntensity:.5}),"shed",n=>{n.vertexShader=ae+`varying float vKind; varying vec3 vLP; varying vec3 vSc; varying vec3 vN0;
`+zo+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      ${we}
      vKind = kind; vLP = position; vN0 = normal;
      #ifdef USE_INSTANCING
        vSc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      #else
        vSc = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
      #endif`),n.fragmentShader=`uniform float night; varying float vKind; varying vec3 vLP; varying vec3 vSc; varying vec3 vN0;
`+Fa+n.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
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
      totalEmissiveRadiance += vec3(1., 0.66, 0.36) * win * habLit(fract(vSc.x * 0.37 + vSc.y * 1.31), floor(m.x / 1.4) * 0.11) * (0.4 + 1.8 * bay) + vec3(1., 0.85, 0.6) * lamp * (0.4 + 4. * night);`).replace("#include <lights_fragment_maps>",Xo)}),he=Ae("shed",ae,we);function ze(n,{remap:u=0,baryMull:O=!0,color:b=9082530}={}){return J(new e.MeshStandardMaterial({color:b,roughness:.035,metalness:.9,envMap:r,envMapIntensity:1.4,transparent:!0,depthWrite:!1,emissive:16777215,emissiveIntensity:0}),n,v=>{v.vertexShader=(O?`attribute vec3 bary; varying vec3 vBary;
`:"")+`varying float vGY;
`+(`varying float vOh;
`+zo)+v.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
        ${O?"vBary = bary;":""} vGY = position.y; vOh = habInstHash();`),v.fragmentShader=(O?`varying vec3 vBary;
`:"")+`uniform float night; varying float vGY;
varying float vOh;
`+Fa+v.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
        float mull = ${O?"1. - smoothstep(0.035, 0.08, min(min(vBary.x, vBary.y), vBary.z))":"0."};
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.15, 0.14), mull);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.5, mull);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        totalEmissiveRadiance = emissive * vec3(1., 0.6, 0.3) * (1. - mull);
        totalEmissiveRadiance += vec3(1., 0.58, 0.26) * habLit(vOh, 0.31) * 0.22 * (1. - mull) * (1.2 - vGY);`).replace("#include <lights_fragment_maps>",Xo).replace("#include <opaque_fragment>",`
        // the sun glint on near-mirror glass overflows half float (inf), which bloom/DOF smear into a hard square: cap it
        outgoingLight = min(outgoingLight, vec3(12.));
        float fr = pow(1. - clamp(abs(dot(normalize(vViewPosition), normal)), 0., 1.), 2.2);
        float lum = dot(outgoingLight, vec3(0.3, 0.59, 0.11));
        diffuseColor.a = ${u?`clamp(opacity / ${u.toFixed(3)}, 0., 1.)`:"opacity"} * clamp(max(max(mix(0.5, 1., fr), lum * 1.4), mull), 0., 1.);
        #include <opaque_fragment>`)})}let pe=L(8),et=(()=>{let n=F({kind:1});return pe.edges.forEach(([u,O])=>P(n,pe.verts[u],pe.verts[O],1,.0042,.006,.005,{kind:0})),pe.verts.forEach(u=>g(n,u,1,.009,.008,{kind:1},5)),n.build()})(),Ee=(()=>{let n=F({bary:3});return pe.faces.forEach(u=>{let O=u.v.map(X=>u.c.clone().lerp(X,.97).multiplyScalar(.994)),b=u.c.clone().normalize(),v=h(b,.02).sub(b);n.tri(O[0],O[1],O[2],{bary:G},u.c,O.map(X=>X.clone().normalize().add(v).normalize()))}),n.build()})(),lt=new e.SphereGeometry(.975,28,10,0,Math.PI*2,0,Math.PI/2),xt=(()=>{let n=F({color:3,kind:1}),u=(b,v,X=!0)=>{n.geo(b,v,p=>p.y<-.5,X),b.dispose()};{let b=new e.CircleGeometry(.985,40);b.rotateX(-Math.PI/2),b.translate(0,.004,0),u(b,{color:[.5,.43,.36]})}let O=[[.62,.05],[.48,.1],[.34,.15]];O.forEach(([b,v])=>{let X=new e.CylinderGeometry(b,b*1.02,v,28);X.translate(0,v/2,0),u(X,{color:(p,Y)=>Y.y>.5?[.16+I()*.05,.22+I()*.05,.07]:[.62,.57,.5]})});{let b=new e.CylinderGeometry(.065,.085,.6,10);b.translate(0,.3,0),u(b,{color:[.82,.8,.76]})}for(let b of[.24,.36,.48]){let v=new e.CylinderGeometry(.083-b*.03,.083-b*.03,.035,10,1,!0);v.translate(0,b,0),u(v,{color:[.05,.05,.06],kind:1})}for(let b=0;b<7;b++){let v=b/7*Math.PI*2+.3,X=.78+b%2*.06,p=.08+b%3*.05,Y=Math.cos(v)*X,oe=Math.sin(v)*X,q=new e.BoxGeometry(.11,p,.09);q.rotateY(-v),q.translate(Y,p/2,oe),u(q,{color:[.84,.82,.78]});let Q=new e.BoxGeometry(.114,.02,.094);Q.rotateY(-v),Q.translate(Y,p*.62,oe),u(Q,{color:[.05,.05,.06],kind:1})}for(let b=0;b<44;b++){let v=b%3,[X,p]=O[v],Y=(v===2?.12:O[v+1][0]+.03)+I()*(X-(v===2?.16:O[v+1][0]+.06)),oe=I()*6.28,q=.018+I()*.016,Q=new e.IcosahedronGeometry(q,0);Q.scale(1,1.4,1),Q.translate(Math.cos(oe)*Y,p+q*1.2,Math.sin(oe)*Y);let Ne=I();n.geo(Q,{color:[.12+Ne*.08,.2+Ne*.08,.06]},null,!0),Q.dispose()}return n.build()})(),Dt=(()=>{let n=F({color:3});{let u=new e.CylinderGeometry(1.03,1.03,.03,64,1,!0);u.translate(0,.015,0),n.geo(u,{color:[.4,.36,.31]}),u.dispose()}{let u=new e.RingGeometry(.99,1.03,64);u.rotateX(-Math.PI/2),u.translate(0,.03,0),n.geo(u,{color:[.48,.42,.35]}),u.dispose()}{let u=new e.CylinderGeometry(1.035,1.11,.026,64,1,!0);u.translate(0,.013,0),n.geo(u,{color:()=>[.42+I()*.06,.2+I()*.03,.09]}),u.dispose()}return n.build()})(),wt=J(new e.MeshStandardMaterial({color:14209220,roughness:.34,metalness:.6,envMap:r,envMapIntensity:.7}),"lattice",n=>{n.vertexShader=`attribute float kind; varying float vKind;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vKind = kind;`),n.fragmentShader=`uniform float night; varying float vKind;
`+n.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      diffuseColor.rgb *= vKind > 0.5 ? 0.6 : 1.;`).replace("#include <lights_fragment_maps>",Xo)}),Vt=J(new e.MeshStandardMaterial({color:16777215,vertexColors:!0,roughness:.85,metalness:.05}),"interior",n=>{n.vertexShader=`attribute float kind; varying float vKind;${` varying float vOh;
`+zo}
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vKind = kind; vOh = habInstHash();`),n.fragmentShader=`uniform float night; varying float vKind; varying float vOh;
`+Fa+n.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1., 0.66, 0.36) * step(0.5, vKind) * (0.2 + 3.2 * habLit(vOh, 0.31));`)}),Gt=new e.MeshStandardMaterial({color:16777215,vertexColors:!0,roughness:.95});w.push(Gt);function Mt(){let n=new e.Group;n.name="bigDome";let u=new e.Mesh(et,wt);u.name="lattice",u.castShadow=u.receiveShadow=!0,u.customDepthMaterial=new e.MeshDepthMaterial({depthPacking:e.RGBADepthPacking});let O=new e.Mesh(xt,Vt);O.name="interior",O.castShadow=O.receiveShadow=!0;let b=new e.Mesh(Dt,Gt);b.name="base",b.receiveShadow=!0;let v=new e.Mesh(W,Z);v.name="skirt",v.scale.set(.9,1,.9),v.renderOrder=-1,u.add(O,b,v);let X=ze("bigglass",{remap:.28}),p=new e.Mesh(Ee,X);p.name="glass",p.receiveShadow=!0,p.castShadow=!0;let Y=new e.MeshDepthMaterial({depthPacking:e.RGBADepthPacking,alphaHash:!0,opacity:0,side:e.DoubleSide});p.customDepthMaterial=Y;let oe=0;Object.defineProperty(X,"opacity",{get:()=>oe,set:Ne=>{oe=Ne,Y.opacity=.45*Math.min(1,Math.max(0,Ne/.28))},configurable:!0}),X.opacity=0;let q=new e.MeshBasicMaterial({color:16751184,transparent:!0,opacity:0,side:e.BackSide,blending:e.AdditiveBlending,depthWrite:!1});q.onBeforeCompile=Ne=>{Ne.uniforms.night=c,Ne.vertexShader=`varying float vGY; varying float vOh;
`+zo+Ne.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vGY = position.y; vOh = habInstHash();`),Ne.fragmentShader=`uniform float night; varying float vGY; varying float vOh;
`+_s+Ne.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb *= 2.6 * (0.35 + 1.1 * (1. - vGY)) * habLit(vOh, 0.31) / max(night, 0.02);`)},q.customProgramCacheKey=()=>"hab-bigglow";let Q=new e.Mesh(lt,q);return Q.name="glow",n.add(u,p,Q),n}let te=16,Le=(()=>{let n=new e.CylinderGeometry(2.4,2.4,1,te,1,!0).rotateZ(Math.PI/2).translate(.5,0,0),u=n.toNonIndexed();return n.dispose(),u.computeVertexNormals(),u.computeBoundingSphere(),u})(),tt=ze("tube",{baryMull:!1,color:8227478});tt.emissive.setRGB(1.6,1.6,1.6);let ot=(()=>{let n=F({kind:1}),u=16,O=.11/62,b=X=>X/te*Math.PI*2,v=(X,p,Y)=>new o(X,p*Math.sin(Y),p*Math.cos(Y));for(let X=0;X<=u;X++){let p=Math.min(1-O,Math.max(O,X/u)),Y=2.53,oe=2.41;for(let q=0;q<te;q++){let Q=b(q),Ne=b(q+1),ct=(Q+Ne)/2,Ue=v(0,1,ct);n.quad(v(p-O,Y,Q),v(p+O,Y,Q),v(p+O,Y,Ne),v(p-O,Y,Ne),{kind:0},Ue),n.quad(v(p-O,oe,Q),v(p+O,oe,Q),v(p+O,oe,Ne),v(p-O,oe,Ne),{kind:0},Ue.clone().negate());for(let Fe of[-1,1])n.quad(v(p+Fe*O,oe,Q),v(p+Fe*O,Y,Q),v(p+Fe*O,Y,Ne),v(p+Fe*O,oe,Ne),{kind:0},new o(Fe,0,0))}if(X%2===0||X===u)for(let q of[-1.1,1.1])n.box(p,-2.52,q,O*5,.16,.7,{kind:3})}n.box(.5,-1.8,0,1,.12,3.1,{kind:1});for(let X of[-1.42,1.42])n.box(.5,-1.72,X,1,.04,.08,{kind:2});for(let X of[-2.1,2.1])n.box(.5,-1.05,X,1,.08,.08,{kind:0});return n.build()})(),$e=J(new e.MeshStandardMaterial({color:13814462,roughness:.4,metalness:.55,envMap:r,envMapIntensity:.7}),"rib",n=>{n.vertexShader=`attribute float kind; varying float vKind;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vKind = kind;`),n.fragmentShader=`uniform float night; varying float vKind;
`+n.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      diffuseColor.rgb *= vKind > 0.5 && vKind < 1.5 ? vec3(0.55, 0.5, 0.45) : (vKind > 2.5 ? vec3(0.45, 0.4, 0.36) : vec3(1.));`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1., 0.72, 0.45) * step(1.5, vKind) * (1. - step(2.5, vKind)) * (0.2 + 3. * night);`).replace("#include <lights_fragment_maps>",Xo)});[le,ge,me,Te,We,Ce,k,d,W,j,Le,ot,et,Ee,xt,Dt].forEach(n=>n.computeBoundingSphere()),Object.assign(A,{habShell:x(le),habGlass:x(ge),habFrame:x(We),ringPad:x(k),skirt:x(W),shed:x(j),tube:x(Le),rib:x(ot),bigDome:{lattice:x(et),glass:x(Ee),glow:x(lt),interior:x(xt),base:x(Dt)}});function Ze(n){[...w,tt].forEach(u=>{"envMap"in u&&u!==Gt&&u!==B&&u!==Vt&&(u.envMap=n,u.needsUpdate=!0)})}return{night:c,tris:A,setEnv:Ze,habShellGeo:le,habShellMat:ve,habShellDepthMat:ee,habShellGeoHi:me,habShellMatFar:N,habGlassGeo:ge,habGlassMat:M,habGlassGeoHi:Te,habGlassMatFar:m,habFrameGeo:We,habFrameMat:T,habFrameDepthMat:z,habFrameGeoFar:Ce,ringPadGeo:k,ringPadGeoFar:d,ringPadMat:B,skirtGeo:W,skirtMat:Z,bigDome:Mt,shedGeo:j,shedMat:xe,shedDepthMat:he,tubeGeo:Le,tubeMat:tt,ribGeo:ot,ribMat:$e}}var fo={x:0,y:-6e3,z:0},hn=.1,$t={land:[[55,-150],[15,-168]],build:[-25,-100]},$s=`
float h3(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x);vec3 f=fract(x);f=f*f*(3.0-2.0*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n3(p);p*=2.03;a*=.5;}return v;}`;function ei({THREE:e,renderer:t,scene:r,cam:i,planets:o,sunLight:c,ambient:A,hemi:w,files:F,HIGH:x,lateRockets:I,lodPath:L}){let P=new e.Vector3(fo.x,fo.y,fo.z),g=Ya>=2&&!(Ka&&t.extensions.has("KHR_parallel_shader_compile"))?4:5,h=g===5?$s:$s.replace("for(int i=0;i<5;i++)","for(int i=0;i<4;i++)"),G=F.dtmN||512,J=new e.Group;J.position.copy(P),J.visible=!1,r.add(J),c.castShadow=!0;{let ue=c.shadow,Ve=ue.camera;ue.mapSize.set(x?4096:2048,x?2048:1024),ue.bias=-5e-4,ue.normalBias=.35,Ve.left=-390,Ve.right=390,Ve.near=60,Ve.far=1300}r.fog=new e.Fog(0,1e8,1e9);let Ae=(()=>{let ue=7;return()=>(ue=ue*16807%2147483647)/2147483647})(),R=new e.Vector3,y=0,E=null,Me=null,_=Promise.all([import("./rockets-UFHSZPE3.js"),import("./foot-model-starship-YAY5VX4O.js"),import("./foot-model-kit-W4SB7ESC.js")]).then(([ue,Ve,We])=>Me={createRockets:ue.createRockets,foot:{buildStarships:Ve.buildStarships,mergeAll:We.mergeAll,steel:{STEEL_FLAT:Ve.STEEL_FLAT,steelUniforms:Ve.steelUniforms,steelShader:Ve.steelShader}}}).catch(ue=>console.warn("film rockets:",ue)),$={tDtm:{value:null},tHi:{value:null},tCtx:{value:null},uOn:{value:new e.Vector3(0,0,0)},uHB0:{value:0},tMars:o.mars.material.uniforms.tMap},Be=o.air&&o.air.uniforms.dome||{uSun:{value:new e.Vector3(0,1,0)},uK:{value:1},uAmb:{value:1},uOrigin:{value:P.clone()}},de=[0,0,0],ke=500;{let ue=(Ve,We,Ce)=>{let Xe=new e.DataTexture(new Uint8Array([Ve,We,Ce,255]),1,1);return Xe.needsUpdate=!0,Xe};$.tDtm.value=ue(128,0,0),$.tHi.value=ue(128,128,128),$.tCtx.value=ue(128,128,128)}function fe(ue){let Ve=new e.WebGLRenderTarget(4,1,{depthBuffer:!1,minFilter:e.NearestFilter,magFilter:e.NearestFilter,generateMipmaps:!1}),We=new e.ShaderMaterial({uniforms:{tDtm:{value:ue}},toneMapped:!1,depthTest:!1,depthWrite:!1,vertexShader:"void main(){ gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:`uniform sampler2D tDtm; void main(){ float k=floor(gl_FragCoord.x); vec2 o=vec2(mod(k,2.),floor(k*.5));
      vec2 uv=(vec2(${G/2-.5})+o)/${G}.; gl_FragColor=texture2D(tDtm,vec2(uv.x*.5+.5,uv.y)); }`}),Ce=new e.Mesh(new e.PlaneGeometry(2,2),We),Xe=new e.Scene;Ce.frustumCulled=!1,Xe.add(Ce);let He=new Uint8Array(16),ve=t.getRenderTarget();t.setRenderTarget(Ve),t.render(Xe,i),t.readRenderTargetPixels(Ve,0,0,4,1,He),t.setRenderTarget(ve),Ve.dispose(),We.dispose(),Ce.geometry.dispose();let N=M=>(He[M*4]*256+He[M*4+1])/65535;return-2664.712+352.3924*(((N(0)+N(1))/2+(N(2)+N(3))/2)/2)}let be=null;function U(){if(be)return be;let ue=t.capabilities.getMaxAnisotropy(),Ve=Ce=>{try{t.initTexture(Ce)}catch{}},We=(Ce,Xe,He)=>new Promise(ve=>{if(!Ce)return ve();So(e,Ce,{flipY:!0}).then(N=>{He(N),Ve(N),de[Xe]=performance.now(),ve()},()=>ve())});return be=Promise.all([We(F.dtm,0,Ce=>{Ce.colorSpace=e.NoColorSpace,Ce.magFilter=Ce.minFilter=e.NearestFilter,Ce.generateMipmaps=!1,Ce.flipY=!0,$.tDtm.value=Ce,$.uHB0.value=fe(Ce)}),We(F.hiBump,1,Ce=>{Ce.colorSpace=e.NoColorSpace,Ce.anisotropy=ue,$.tHi.value=Ce}),We(F.ctxBump,2,Ce=>{Ce.colorSpace=e.NoColorSpace,Ce.anisotropy=ue,$.tCtx.value=Ce})])}let le=()=>{let ue=performance.now(),Ve=We=>We?pt(ue-We,0,ke):0;$.uOn.value.set(Ve(de[0]),Ve(de[1]),Ve(de[2]))};function*ge(){U();let ue=`
uniform sampler2D tDtm, tHi, tCtx, tMars; uniform vec3 uOn; uniform float uHB0; // uHB0 = hB(vec2(0.)), read back once after the DTM loads
// 16-bit heights live in R (hi byte) and G (lo byte); filter by hand so the bytes never blend across a carry
float dtmTap(vec2 uv, float side){ vec2 t=vec2(uv.x*.5+side*.5, uv.y); vec4 c=texture2D(tDtm,t); return (c.r*255.*256.+c.g*255.)/65535.; }
float dtmBil(vec2 uv, float side){ vec2 p=uv*${G}.-.5, f=fract(p), i=floor(p);
  float a=dtmTap((i+vec2(.5,.5))/${G}.,side), b=dtmTap((i+vec2(1.5,.5))/${G}.,side), c=dtmTap((i+vec2(.5,1.5))/${G}.,side), d=dtmTap((i+vec2(1.5,1.5))/${G}.,side);
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float hA(vec2 p){ return -2621.547+62.5074*dtmBil(vec2(p.x/1600.+.5,.5-p.y/1600.),0.); }   // HiRISE DTM, metres (areoid)
float hB(vec2 p){ return -2664.712+352.3924*dtmBil(vec2(p.x/12000.+.5,.5-p.y/12000.),1.); } // CTX DTM
float terrH(vec2 p){
  float b=hB(p), a=hA(p), wa=1.-smoothstep(560.,780.,max(abs(p.x),abs(p.y)));
  float h=mix(b,a,wa)-uHB0;
  float d=length(p);
  return uOn.x*h*smoothstep(330.,620.,d)            // the city's graded pad eases back into the real ground
    *(1.-smoothstep(JF0,JF1,d));                      // and the far band flattens onto the sky dome's ground (no step at the mesh edge)
}`,Ve=`const float JF0=3300., JF1=4400.;
`;{let V=x?420:210,H=V+1,ye=9e3,je=ye/V,Pe=new Float32Array(H*H*3),ut=new Uint32Array(V*V*6);for(let Ct=0,It=0;Ct<H;Ct++){let Ke=-ye/2+Ct*je;for(let qe=0;qe<H;qe++,It+=3)Pe[It]=-ye/2+qe*je,Pe[It+2]=Ke}for(let Ct=0,It=0;Ct<V;Ct++)for(let Ke=0;Ke<V;Ke++,It+=6){let qe=Ke+H*Ct,Bt=qe+H,vo=Bt+1,ie=qe+1;ut[It]=qe,ut[It+1]=Bt,ut[It+2]=ie,ut[It+3]=Bt,ut[It+4]=vo,ut[It+5]=ie}let Ft=new e.BufferGeometry;Ft.setIndex(new e.BufferAttribute(ut,1)),Ft.setAttribute("position",new e.BufferAttribute(Pe,3)),Ft.boundingSphere=new e.Sphere(new e.Vector3,ye*.7072),Ft.boundingBox=new e.Box3(new e.Vector3(-ye/2,0,-ye/2),new e.Vector3(ye/2,0,ye/2));let Rt=new e.MeshStandardMaterial({roughness:.95,metalness:0});Rt.customProgramCacheKey=()=>"jezeroTerrain",Rt.onBeforeCompile=Ct=>{Object.assign(Ct.uniforms,$),Object.assign(Ct.uniforms,{uJSun:Be.uSun,uJK:Be.uK,uJAmb:Be.uAmb,uJOrigin:Be.uOrigin}),Ct.vertexShader=Ve+ue+`
varying vec3 vTP; varying vec3 vTN;
`+Ct.vertexShader.replace("#include <beginnormal_vertex>",`vec3 objectNormal; { vec2 p=position.xz; float e=8.;
          objectNormal=normalize(vec3(-(terrH(p+vec2(e,0.))-terrH(p-vec2(e,0.)))/(2.*e),1.,-(terrH(p+vec2(0.,e))-terrH(p-vec2(0.,e)))/(2.*e))); vTN=objectNormal; }
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3( tangent.xyz );
        #endif`).replace("#include <begin_vertex>",`#include <begin_vertex>
transformed.y+=terrH(position.xz)-dot(position.xz,position.xz)/(2.*3389500.); vTP=transformed;`),Ct.fragmentShader=Ve+ue+`
varying vec3 vTP; varying vec3 vTN;
uniform vec3 uJSun, uJOrigin; uniform float uJK, uJAmb;
`+h+tn+`
      // greyscale orbital images -> height for shading only
      float bumpL(vec2 p){ float a=uOn.y*(1.-smoothstep(640.,790.,max(abs(p.x),abs(p.y)))), b=uOn.z*(1.-smoothstep(5000.,5900.,max(abs(p.x),abs(p.y))));
        float hb=texture2D(tCtx,vec2(p.x/12000.+.5,.5-p.y/12000.)).r, ha=texture2D(tHi,vec2(p.x/1600.+.5,.5-p.y/1600.)).r;
        return mix(.5,mix(hb,ha,a),max(a,b)); }
      // fbm with each octave faded to its mean once it nears a pixel (fw = base-octave cycles per pixel): no far shimmer
      float fbmBL(vec3 p, float fw){ float v=0.,a=.5; for(int i=0;i<${g};i++){ float k=1.-smoothstep(.3,.6,fw); v+=a*(k>0.? mix(.5,n3(p),k) : .5); p*=2.03; fw*=2.03; a*=.5; } return v; }
      vec3 tA; float tR;
    `+Ct.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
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
          normal=normalize(normal+(viewMatrix*vec4(-gx*k*.1,0.,-gz*k*.1,0.)).xyz); }`)};let zt=new e.Mesh(Ft,Rt);zt.receiveShadow=!0,J.add(zt)}let We={sunDir:{value:new e.Vector3},night:{value:0}},Ce=new e.Mesh(new e.SphereGeometry(7e3,48,24),new e.ShaderMaterial({side:e.BackSide,depthWrite:!1,fog:!1,uniforms:We,vertexShader:"varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`uniform vec3 sunDir; uniform float night; varying vec3 vD; ${h}
  void main(){ float e=clamp(vD.y,0.,1.), sd=max(dot(vD,sunDir),0.);
    vec3 dayC=mix(vec3(0.78,0.54,0.36),vec3(0.36,0.22,0.15),pow(e,0.6));
    vec3 duskC=mix(vec3(0.2,0.14,0.13),vec3(0.015,0.015,0.03),pow(e,0.45));
    vec3 c=mix(dayC,duskC,night)+vec3(0.3,0.5,0.9)*pow(sd,22.)*(0.2+night*0.55)+vec3(0.5,0.6,0.8)*pow(sd,160.)*0.6;
    c+=vec3(0.9)*step(0.9975,h3(floor(vD*500.)))*smoothstep(0.5,1.,night)*smoothstep(0.05,0.3,e);
    gl_FragColor=vec4(c,1.); }`}));J.add(Ce),yield;let Xe=[62,132,204],He=8,ve=[[0,0,20,.02]],N=[];for(let V=0;V<4;V++){let H=Math.PI/8+V*Math.PI/2;ve.push([Math.cos(H)*96,Math.sin(H)*96,15,.26+V*.08]),N.push(H)}let C=(V,H)=>Math.abs(((V-H)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI),M=[],m=[];for(let V=34;V<238;V+=14){let H=V*.11;for(;H<V*.11+Math.PI*2-.05;){let ye=Math.min(6.6,2.6+Ae()*3.2+5*Math.exp(-V/70)),je=Math.cos(H)*V,Pe=Math.sin(H)*V,ut=[...Array(He)].some((zt,Ct)=>C(H,Ct*Math.PI/4)*V<ye+4),Ft=V<86&&N.some(zt=>C(H,zt)*V<ye+3.5);if(!(ut||Ft||Xe.some(zt=>Math.abs(V-zt)<ye+3.5)||ve.some(([zt,Ct,It])=>Math.hypot(je-zt,Pe-Ct)<It+ye+3))&&Ae()>.1){let zt=.06+V/238*.58+Ae()*.08;V>175&&Ae()<.28?m.push({x:je,z:Pe,w:8+Ae()*4,d:5,h:2.5+Ae()*2.5,rot:H,bt:zt}):M.push({x:je,z:Pe,r:ye,ys:.72+Ae()*.35,rot:Ae()*6.28,bt:zt,seed:Ae()*50})}H+=(2*ye+2.6)/V}}let T={night:{value:0}},ee=Hs({THREE:e,renderer:t});yield;let z=Es({THREE:e,renderer:t,envMap:ee,frameDetail:"low"});yield,M.forEach(V=>V.col=new e.Color().setHSL(.08,.06+Ae()*.06,.72+Ae()*.16)),m.forEach(V=>V.col=new e.Color().setHSL(.07,.08,.55+Ae()*.15));let ce=(V,H)=>V.bt-H.bt,k=[...M].sort(ce),d=[...m].sort(ce);x||k.forEach((V,H)=>V.skip=H%2===1),k.forEach(V=>{($t.land.some(([H,ye])=>Math.hypot(V.x-H,V.z-ye)<V.r+16)||Math.hypot(V.x-$t.build[0],V.z-$t.build[1])<V.r+30)&&(V.skip=!0)});let B=k.filter(V=>!V.skip),W=.028,Z=L?L():[];B.forEach(V=>{let H=1/0;for(let ye of Z)H=Math.min(H,Math.hypot(ye.x-V.x,ye.y,ye.z-V.z));V.near=!Z.length||V.r/H>W});let j=(V,H)=>{let ye=Math.max(1,V.length),je=(ut,Ft)=>{let Rt=new e.InstancedMesh(ut,Ft,ye);return Rt.count=0,Rt},Pe={list:V,shell:je(H?z.habShellGeoHi:z.habShellGeo,H?z.habShellMat:z.habShellMatFar),glass:je(H?z.habGlassGeoHi:z.habGlassGeo,H?z.habGlassMat:z.habGlassMatFar),frame:je(H?z.habFrameGeo:z.habFrameGeoFar,z.habFrameMat),pad:je(H?z.ringPadGeo:z.ringPadGeoFar,z.ringPadMat)};return Pe.shell.customDepthMaterial=z.habShellDepthMat,Pe.glass.receiveShadow=Pe.frame.receiveShadow=!0,Pe.frame.castShadow=!1,Pe.shell.castShadow=Pe.shell.receiveShadow=Pe.pad.castShadow=Pe.pad.receiveShadow=!0,V.forEach((ut,Ft)=>Pe.shell.setColorAt(Ft,ut.col)),Pe},ae=[j(B.filter(V=>V.near),!0),j(B.filter(V=>!V.near),!1)],we=new e.InstancedMesh(z.skirtGeo,z.skirtMat,B.length),xe=new e.InstancedMesh(z.shedGeo,z.shedMat,m.length);xe.customDepthMaterial=z.shedDepthMat,d.forEach((V,H)=>xe.setColorAt(H,V.col));let he=V=>new e.Sphere(new e.Vector3(0,10,0),V),ze=ae.flatMap(V=>[V.shell,V.glass,V.frame,V.pad]);[...ze,we,xe].forEach(V=>V.boundingSphere=he(270)),yield,J.add(...ze,we,xe),xe.castShadow=xe.receiveShadow=!0;let pe=[],et=[],Ee=[];Xe.forEach(V=>{let H=[];for(let ye=0;ye<=200;ye++){let je=ye/200*Math.PI*2;if(H.push(new e.Vector3(Math.cos(je)*V,.4,Math.sin(je)*V)),ye%2===0)for(let Pe of[-2.6,2.6])pe.push(Math.cos(je)*(V+Pe),1.6,Math.sin(je)*(V+Pe)),et.push(.04+V/236*.55+ye/200*.08)}Ee.push([H,.02+V/236*.55])});for(let V=0;V<He;V++){let H=V*Math.PI/4,ye=[new e.Vector3(Math.cos(H)*20,.4,Math.sin(H)*20),new e.Vector3(Math.cos(H)*250,.4,Math.sin(H)*250)];Ee.push([ye,0]);for(let je=24;je<250;je+=4)for(let Pe of[-3,3])pe.push(Math.cos(H)*je+Math.cos(H+1.5708)*Pe,1.6,Math.sin(H)*je+Math.sin(H+1.5708)*Pe),et.push(.02+je/250*.62)}let lt=Ee.map(([V,H])=>{let ye=new e.Line(new e.BufferGeometry().setFromPoints(V),new e.LineBasicMaterial({color:16756848,transparent:!0,opacity:0}));return ye.userData.bt=H,J.add(ye),ye}),xt={g:{value:0},night:{value:0},t:{value:0}},Dt=(V,H)=>new e.ShaderMaterial({transparent:!0,depthWrite:!1,blending:e.AdditiveBlending,uniforms:xt,vertexShader:V,fragmentShader:H}),wt="varying vec3 vC; varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vC*vA*smoothstep(.5,.05,d)*2.4,1.); }";{let V=new e.BufferGeometry;V.setAttribute("position",new e.Float32BufferAttribute(pe,3)),V.setAttribute("bt",new e.Float32BufferAttribute(et,1)),J.add(new e.Points(V,Dt("attribute float bt; uniform float g; uniform float night; varying vec3 vC; varying float vA; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vC=vec3(1.,0.66,0.3); vA=smoothstep(bt,bt+0.025,g)*(0.15+0.85*night); gl_PointSize=clamp(520./-mv.z,1.2,6.); gl_Position=projectionMatrix*mv; }",wt)))}{let V=[],H=[];M.filter(je=>je.r>5).forEach(je=>{let Pe=Ae();je.skip||(V.push(je.x,je.r*je.ys+.6,je.z),H.push(je.bt+.16,Pe))});let ye=new e.BufferGeometry;ye.setAttribute("position",new e.Float32BufferAttribute(V,3)),ye.setAttribute("bs",new e.Float32BufferAttribute(H,2)),J.add(new e.Points(ye,Dt("attribute vec2 bs; uniform float g; uniform float t; uniform float night; varying vec3 vC; varying float vA; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vC=vec3(1.,0.12,0.06); vA=step(bs.x,g)*step(0.55,fract(t*0.7+bs.y))*(0.3+0.7*night)*1.6; gl_PointSize=clamp(900./-mv.z,2.,9.); gl_Position=projectionMatrix*mv; }",wt)))}let Vt=new e.SphereGeometry(1,32,14,0,Math.PI*2,0,Math.PI/2),Gt=ve.map(([V,H,ye,je])=>{let Pe=z.bigDome();return Pe.position.set(V,0,H),Pe.scale.setScalar(ye),J.add(Pe),{g:Pe,lattice:Pe.getObjectByName("lattice"),glass:Pe.getObjectByName("glass"),glow:Pe.getObjectByName("glow"),bt:je}}),Mt=N.map((V,H)=>{let ye=new e.Group;ye.position.set(Math.cos(V)*19,2.6,Math.sin(V)*19),ye.rotation.y=-V;let je=new e.Mesh(z.ribGeo,z.ribMat);return je.castShadow=je.receiveShadow=!0,ye.add(new e.Mesh(z.tubeGeo,z.tubeMat),je),J.add(ye),{g:ye,bt:.12+H*.07}}),te=[];for(let V=262;V<345;V+=4.2)for(let H=.25;H<1.35;H+=3.2/V)te.push({x:Math.cos(H)*V,z:Math.sin(H)*V,bt:.22+(V-262)/83*.22+(H-.25)*.12});te.sort(ce);let Le=new e.InstancedMesh(new e.BoxGeometry(3,.1,2.2).translate(0,1.2,0),new e.MeshStandardMaterial({color:1451068,metalness:.85,roughness:.22,emissive:330260}),te.length);Le.castShadow=Le.receiveShadow=!0,Le.boundingSphere=he(360),J.add(Le),yield;let tt=new e.MeshStandardMaterial({color:15770458,emissive:3807744,roughness:.6}),ot=M.filter(V=>V.r>4.2&&!V.skip),$e=ot.filter((V,H)=>H%Math.max(1,Math.floor(ot.length/20))===3).slice(0,20).map((V,H)=>{let ye=new e.Group;ye.position.set(V.x+V.r+2,0,V.z+2);let je=Math.max(22,V.r*V.ys+16),Pe=new e.Mesh(new e.BoxGeometry(1,je,1).translate(0,je/2,0),tt),ut=new e.Group;return ut.position.y=je,ut.add(new e.Mesh(new e.BoxGeometry(30,.8,.8).translate(8,0,0),tt),new e.Mesh(new e.BoxGeometry(3,2.2,2).translate(-6,-.8,0),tt),new e.Mesh(new e.BoxGeometry(.08,10,.08).translate(18,-5,0),tt)),ye.add(Pe,ut),ye.traverse(Ft=>{Ft.isMesh&&(Ft.castShadow=!0)}),J.add(ye),{g:ye,jib:ut,bt:V.bt,ph:H*1.7}}),Ze=null,n=(V=!0)=>Ze=Me.createRockets({THREE:e,foot:Me.foot,colony:J,envMap:ee,high:x,sites:$t,light:V});yield,Me?n():_.then(()=>{Me&&(n(!1),I(Ze))}),yield;let u=is({THREE:e,colony:J,layout:Rs({high:x,rockets:!0}),envMap:ee,high:x,arrive:hn,hideLines:lt,solar:Le}),O=-1,b=new e.Matrix4,v=new e.Quaternion,X=new e.Vector3(0,1,0),p=new e.Vector3,Y=new e.Vector3,oe=new e.Quaternion,q=new e.Color,Q=new e.Color(.78,.54,.36),Ne=new e.Color(.2,.14,.13),ct=new e.Quaternion().setFromEuler(new e.Euler(0,0,.5)),Ue=(V,H)=>{let ye=0;for(;ye<V.length&&V[ye].bt<H;)ye++;return ye},Fe=e.MathUtils.degToRad(.1),K=new e.Color(16773596),se=new e.Color(1,.66,.42),ne=new e.Vector3,ht=new e.Vector3,kt=new e.Vector3,Yt=new e.Vector3,Ut=new e.Vector3,qt=1;function mo(){let V=Ze&&Ze.launch,H=V?V.light.k:0;ne.copy(R),H>.001&&(Ut.copy(V.light.pos),Ut.y=Math.max(Ut.y,4),ne.lerp(Ut.normalize(),pt(H,0,1))),ne.y=Math.max(ne.y,.035),ne.normalize();let ye=Math.round(Math.asin(ne.y)/Fe)*Fe,je=Math.round(Math.atan2(ne.x,ne.z)/Fe)*Fe;if(ne.set(Math.cos(ye)*Math.sin(je),Math.sin(ye),Math.cos(ye)*Math.cos(je)),c.color.copy(K).lerp(se,H),c.intensity=e.MathUtils.lerp(qt,.28*(V?V.light.i:0),H),ne.equals(ht))return!1;ht.copy(ne);let Pe=c.shadow.camera,ut=390*Math.max(ne.y,.06)+80;return Pe.top!==ut&&(Pe.top=ut,Pe.bottom=-ut,Pe.updateProjectionMatrix()),or(c,P,ne,600,kt,Yt),!0}function Lo(V,H,ye=V){le();let je=Math.min(V,1),Pe=Math.max(0,(je-hn)/(1-hn)),ut=y=pt(Pe,.35,.95),Ft=e.MathUtils.lerp(.34,-.05,pt(Pe,.05,1));Ce.visible=!1,R.set(-Math.cos(Ft),Math.sin(Ft),-Math.cos(Ft)*.22).normalize(),We.sunDir.value.copy(R),We.night.value=ut,xt.g.value=Pe,xt.night.value=ut,xt.t.value=H,T.night.value=ut,z.night.value=ut,r.fog.color.copy(q.copy(Q).lerp(Ne,ut)),r.fog.near=500,r.fog.far=4200,qt=e.MathUtils.lerp(2.2,.1,ut),A.intensity=e.MathUtils.lerp(.5,.1,ut),w.intensity=e.MathUtils.lerp(1.5,.12,ut),w.color.copy(q),o.air&&o.air.hemi&&o.air.hemi(w.color),z.tubeMat.emissiveIntensity=ut*.35,Ze&&Ze.update(ye,H,ut),u.update(Pe,H,ut,je);for(let Ke=0;Ke<$e.length;Ke++){let qe=$e[Ke];qe.jib.rotation.y=qe.ph+Pe*46+H*.15}let Rt=mo();if(Math.abs(je-O)<1e-4)return Rt;O=je;for(let Ke=0;Ke<ae.length;Ke++){let qe=ae[Ke],Bt=qe.list,vo=Ue(Bt,Pe),ie=Ue(Bt,Pe-.02),De=Ue(Bt,Pe-.07);for(let Oe=0;Oe<vo;Oe++){let Ie=Bt[Oe],Je=so((Pe-Ie.bt)/.03),Ot=so((Pe-Ie.bt-.02)/.06),vt=so((Pe-Ie.bt-.07)/.08);v.setFromAxisAngle(X,Ie.rot),b.compose(p.set(Ie.x,0,Ie.z),v,Y.set(Ie.r,Je,Ie.r)),qe.pad.setMatrixAt(Oe,b),Oe<ie&&(b.compose(p.set(Ie.x,.45,Ie.z),v,Y.set(Ie.r*1.015,Ie.r*Ie.ys*Ot*1.015,Ie.r*1.015)),qe.frame.setMatrixAt(Oe,b)),Oe<De&&(b.compose(p.set(Ie.x,.45,Ie.z),v,Y.set(Ie.r,Ie.r*Ie.ys*vt,Ie.r)),qe.shell.setMatrixAt(Oe,b),qe.glass.setMatrixAt(Oe,b))}qe.pad.count=vo,qe.frame.count=ie,qe.shell.count=qe.glass.count=De,qe.shell.instanceMatrix.needsUpdate=qe.glass.instanceMatrix.needsUpdate=qe.frame.instanceMatrix.needsUpdate=qe.pad.instanceMatrix.needsUpdate=!0}let zt=Ue(B,Pe);for(let Ke=0;Ke<zt;Ke++){let qe=B[Ke];v.setFromAxisAngle(X,qe.rot),b.compose(p.set(qe.x,0,qe.z),v,Y.set(qe.r,so((Pe-qe.bt)/.03),qe.r)),we.setMatrixAt(Ke,b)}we.count=zt;let Ct=Ue(d,Pe-.04);for(let Ke=0;Ke<Ct;Ke++){let qe=d[Ke],Bt=so((Pe-qe.bt-.04)/.07);v.setFromAxisAngle(X,-qe.rot),b.compose(p.set(qe.x,0,qe.z),v,Y.set(qe.w,qe.h*Bt,qe.d)),xe.setMatrixAt(Ke,b)}xe.count=Ct,we.instanceMatrix.needsUpdate=xe.instanceMatrix.needsUpdate=!0;let It=Ue(te,Pe);for(let Ke=0;Ke<It;Ke++){let qe=te[Ke],Bt=so((Pe-qe.bt)/.04);b.compose(p.set(qe.x,0,qe.z),ct,Y.set(1,Bt,1)),Le.setMatrixAt(Ke,b)}return Le.count=It,Le.instanceMatrix.needsUpdate=!0,lt.forEach(Ke=>Ke.material.opacity=pt(Pe,Ke.userData.bt,Ke.userData.bt+.06)*(.15+.85*ut)),Gt.forEach(Ke=>{let qe=so((Pe-Ke.bt)/.1),Bt=pt(Pe,Ke.bt+.1,Ke.bt+.18);Ke.lattice.scale.set(1,Math.max(.001,qe),1),Ke.g.visible=qe>0,Ke.glass.material.opacity=Bt*.28,Ke.glow.material.opacity=Bt*ut*.28}),Mt.forEach(Ke=>{let qe=so((Pe-Ke.bt)/.08);Ke.g.scale.set(Math.max(.001,qe*62),1,1),Ke.g.visible=qe>0}),$e.forEach(Ke=>{let qe=Math.min(so((Pe-Ke.bt+.08)/.04),1-so((Pe-Ke.bt-.2)/.04));Ke.g.scale.set(1,Math.max(.001,qe),1),Ke.g.visible=qe>.01}),!0}E={build:Lo,cranes:$e,get rockets(){return Ze}}}let me=null;function Te(){return E?!0:(me=me||ge(),me.next().done)}function Qe(){for(;!Te(););}return{group:J,step:Te,ensure:Qe,loadMaps:U,rockReady:_,get api(){return E},get sun(){return R},get night(){return y},get done(){return!!E}}}var dn={grade:{exposure:-.7,contrast:1.08,saturation:.96,warmth:.12,tint:.01,lift:.005,gamma:.98,gain:1.11},lens:{bloomStrength:.89,bloomThreshold:1.26,vignette:.61,grain:.084},beats:{austin:{exposure:.11,warmth:.62},space:{exposure:1.1,warmth:-.53},marsOrbit:{exposure:.76,warmth:.09},colony:{exposure:.45,warmth:.69}}};var vn=[{pr:.75,post:0,trails:!1,shadow:1024,every:3,keep:.4},{pr:1,post:1,trails:!1,shadow:2048,every:2,keep:.6},{pr:1,post:2,trails:!0,shadow:2048,every:1,keep:1},{pr:1,post:3,trails:!0,shadow:4096,every:1,keep:1},{pr:1.25,post:3,trails:!0,shadow:4096,every:1,keep:1},{pr:1.5,post:3,trails:!0,shadow:4096,every:1,keep:1}],ti=vn.length-1,oi=14,sc=9,mn=20,ic=250,lc=3,ho=40,cc=1500,uc=4e3,fc=15e3,hc=6e4,dc=600,ai=33;function ri({high:e=!0,top:t=null,start:r=null,apply:i,hold:o=()=>!1,holdUp:c=()=>!1,capOK:A=()=>!1,gpu:w=()=>null}={}){let x=(typeof location<"u"?new URLSearchParams(location.search):new URLSearchParams).get("perf"),I=x==="log"||no,L=x==="off"||es,P=/^[0-5]$/.test(x||"")?+x:null,g=t!=null?Math.max(0,Math.min(ti,t)):e?ti:2,h=P??(r!=null?Math.max(0,Math.min(g,r)):g),G=g,J=0,Ae=0,R=0,y=0,E=-1e9,Me=0,_=-1,$=new Float32Array(ho),Be=new Float32Array(ho),de=0,ke=0,fe=0,be=0,U=0,le=0,ge={level:h,ceil:G,p90:0,med:0,steps:0,gpu:null,capped:!1,coarse:!1},me=(...C)=>{I&&console.log("[film perf]",...C)},Te=new Float32Array(8),Qe=0,ue=0,Ve=0,We=-1e9,Ce=!1;function Xe(C){if(Ve++,C<2&&(We=Ve),Ce=Ve-We<120,!Ce)return Qe=0,C;if(Te[ue]=C,ue=ue+1&7,Qe<8&&Qe++,Qe<8)return null;let M=0,m=1e9;for(let T=0;T<8;T++)M+=Te[T],Te[T]>=2&&Te[T]<m&&(m=Te[T]);return m>=50?null:M/8}function He(C,M){C=Math.max(0,Math.min(G,C)),C!==h&&(C<h&&J-E<fc&&(G=h-1,Me=J,E=-1e9,me("ceiling",G)),C>h&&(E=J),h=C,R=J+cc,y=0,de=0,ke=0,fe=0,be=0,ge.steps++,me("level",C,M,"gpu",ge.gpu,"med",ge.med,"coarse",ge.coarse),ve(M))}function ve(C=""){_!==h&&(_=h,ge.level=h,ge.ceil=G,i(vn[h],h,/^(emergency|sustained|pinned|start)/.test(C)))}function N(C){if(_<0&&ve("start"),L||P!=null)return;if(J+=Math.min(C,100),le>0){le--,de=0,ke=0,fe=0,be=0,U=0,y=0;return}if(C>ic){Ae=J,++U>=8&&h>0&&(U=0,He(h-1,"sustained stalls"));return}if(U=0,J-Ae<dc||(C=Xe(C),C==null))return;if(de===ho){let ce=$[ke];ce>mn&&fe--,ce>ai&&be--}else de++;if($[ke]=C,ke=(ke+1)%ho,C>mn&&fe++,C>ai&&be++,de<ho)return;Be.set($),Be.sort();let M=Be[Math.floor(ho*.9)],m=Be[Math.floor(ho*.1)];ge.p90=+M.toFixed(1),ge.med=+Be[ho>>1].toFixed(1),ge.coarse=Ce;let T=A()&&m>25&&M-m<3;ge.capped=T;let ee=w(),z=ee!=null&&isFinite(ee);if(ge.gpu=z?+ee.toFixed(1):null,T&&!z&&h<=g-1){y=0;return}if(be>ho*.6&&h>0&&(!z||ee>oi)){He(h-1,"emergency p90 "+M.toFixed(1));return}if(G<g&&J-Me>hc&&(G=g,ge.ceil=G,me("ceiling lifted")),!(J<R||o())){if(z?ee>oi:M>mn||fe>ho*.12){He(h-1,"p90 "+M.toFixed(1)+" misses "+fe+" gpu "+ge.gpu+" capped "+T);return}h<G&&(z?ee<sc&&(T||fe===0&&M<17.6):fe===0&&M<17.6)&&!c()?y?J-y>uc&&He(h+1,"headroom p90 "+M.toFixed(1)):y=J:y=0}}return{frame:N,LADDER:vn,get level(){return h},get ceil(){return G},get state(){return ge},pin(C){C!=null&&(G=g,He(Math.max(0,Math.min(g,C)),"pinned"))},warm(){le=lc+1,de=0,ke=0,fe=0,be=0,U=0,y=0},reset(){de=0,ke=0,fe=0,be=0,Ae=J}}}var mc=.14,vc=.175,pn=48/157.5,na=[.04,.12,.32,.4],ni=.3,Po=1.12,si=.03,ii=.4,pc=.6,li=-.02,gc=[[-1,-.9],[-.3,-.1],[.43,.49]],ci=(e,t,r,i,o)=>gt(gt(gt(e.austin[t],e.space[t],r),e.marsOrbit[t],i),e.colony[t],o);function eu({THREE:e,host:t,section:r,scenes:i,sol:o,quality:c,files:A}){let w=c==="high",F=new URLSearchParams(location.search).get("touch"),x=!w&&(F?F==="1":matchMedia("(pointer: coarse)").matches),I=[.75,1,1.25,1.5,1.75,2],L=Math.min(w?1.5:x?2:1,ts),P=new e.WebGLRenderer({antialias:!1,powerPreference:"high-performance"});P.setPixelRatio(Math.min(devicePixelRatio,L));let g=Math.max(1,t.clientWidth),h=Math.max(1,t.clientHeight);P.setSize(g,h,!1),P.toneMapping=e.ACESFilmicToneMapping,P.toneMappingExposure=1.05,P.shadowMap.enabled=!0,P.shadowMap.type=e.PCFSoftShadowMap;let G=Ka&&P.extensions.has("KHR_parallel_shader_compile"),J=G?0:Ya;J>=2&&(P.shadowMap.type=e.BasicShadowMap),P.shadowMap.autoUpdate=!1;let Ae=P.domElement;Object.assign(Ae.style,{position:"absolute",inset:"0",width:"100%",height:"100%",display:"block"}),t.insertBefore(Ae,t.firstChild);let R=new e.Scene;R.background=new e.Color(65795);let y=new e.PerspectiveCamera(42,g/h,.1,9e3),E=ys({THREE:e,renderer:P,scene:R,cam:y,low:!w}),{bloom:Me}=E,_=JSON.parse(JSON.stringify(dn)),$=!1,Be=()=>{let a=Pt==="colony"&&d.api&&d.api.rockets;return a?a.launch.exp:0},de=()=>{let a=d.api.cranes;for(let s=0;s<a.length;s++)if(a[s].g.visible)return!0;return!1};function ke(){let a=_.grade,s=_.lens,l=_.beats,f=gc,S=E.look,D=E.grade;if(S&&(S.bloom=s.bloomStrength,S.threshold=s.bloomThreshold,S.vignette=s.vignette,S.grain=s.grain),!D)return;let re=pt(Ye,f[0][0],f[0][1]),Re=pt(Ye,f[1][0],f[1][1]),Ge=pt(Ye,f[2][0],f[2][1]),_e=a.warmth+ci(l,"warmth",re,Re,Ge),nt=a.tint;if(D.expK=2**(a.exposure+ci(l,"exposure",re,Re,Ge)-.55*Be()),_e===0&&nt===0)D.wr=D.wg=D.wb=1;else{let ft=2**(.25*_e),at=2**(-.2*nt),dt=2**(-.25*_e),Se=1/(.2126*ft+.7152*at+.0722*dt);D.wr=ft*Se,D.wg=at*Se,D.wb=dt*Se}D.contrast=a.contrast,D.saturation=a.saturation,D.lift=a.lift,D.gamma=a.gamma,D.gain=a.gain}let fe=!0,be=1,U=(()=>{let a=P.getContext(),s=a&&a.createQuery&&a.getExtension("EXT_disjoint_timer_query_webgl2"),l=new Float32Array(30),f=new Float32Array(30),S=[],D=[],re=0,Re=0,Ge=null,_e=null,nt=!s,ft=()=>{re=0,Re=0,_e=null},at=Se=>{try{a.deleteQuery(Se)}catch{}};function dt(){if(!nt)try{for(;S.length&&a.getQueryParameter(S[0],a.QUERY_RESULT_AVAILABLE);){let Se=S.shift();if(a.getParameter(s.GPU_DISJOINT_EXT)){at(Se);for(let mt of S)at(mt);S.length=0,ft();break}let rt=a.getQueryParameter(Se,a.QUERY_RESULT)/1e6;D.push(Se),rt>=0&&rt<1e3&&(l[Re]=rt,Re=(Re+1)%30,re<30&&re++,_e=null)}}catch{nt=!0,ft()}}return{poll:dt,begin(){if(!(nt||Ge||S.length>=4))try{let Se=D.pop()||a.createQuery();a.beginQuery(s.TIME_ELAPSED_EXT,Se),Ge=Se}catch{nt=!0}},end(){if(Ge){try{a.endQuery(s.TIME_ELAPSED_EXT),S.push(Ge)}catch{nt=!0}Ge=null}},get p90(){return nt||re<20?null:(_e==null&&(f.set(l),_e=f.subarray(0,re).sort()[Math.floor(re*.9)]),_e)},reset(){ft()},dispose(){for(let Se of[...S,...D,Ge])Se&&at(Se);S.length=D.length=0,Ge=null,nt=!0}}})(),le=ri({high:w,top:x?I.length-1:null,start:Xr&&w?3:null,hold:()=>Ye>Ht&&Ye<.52,holdUp:()=>Bo,capOK:()=>!Xr,gpu:()=>U.p90,apply:(a,s,l)=>{fe=a.trails,Va=a.every,be=a.keep;let f=d.api&&d.api.rockets;f&&f.setKeep&&f.setKeep(be),me=null;let S=Math.min(devicePixelRatio||1,L,x?I[s]:a.pr),D=Math.min(w?a.post:Math.min(a.post,1),Kr??3),re=w?a.shadow:Math.min(a.shadow,2048);if((P.getPixelRatio()!==S||E.getQuality()!==D||z.shadow.mapSize.x!==re)&&!l&&!We()){me={q:a,lv:s},Te=performance.now(),Qe=0;return}ge(a,s,S,D,re)}});function ge(a,s,l,f,S){P.getPixelRatio()!==l&&(P.setPixelRatio(l),E.setSize(g,h),E.resetMotion()),E.setQuality(f),E.setDofHalf(w&&s<5),U.reset();let D=z.shadow;D.mapSize.x!==S&&(D.mapSize.set(S,S/2),D.map&&(D.map.dispose(),D.map=null),Fo=!0)}let me=null,Te=0,Qe=0,ue=-1,Ve=0,We=()=>performance.now()-Ve>300||Ye>Ht&&Ye<.52;function Ce(a){Qe=a>.04?Qe+a*1e3:0;let s=performance.now();if(We()||Qe>=1e3||s-Te>3e3){let l=me;me=null,ge(l.q,l.lv,Math.min(devicePixelRatio||1,L,x?I[l.lv]:l.q.pr),Math.min(w?l.q.post:Math.min(l.q.post,1),Kr??3),w?l.q.shadow:Math.min(l.q.shadow,2048))}}(Me.separableBlurMaterials||[]).forEach(a=>{let s=a.uniforms.gaussianCoefficients?.value;if(!s)return;let l=s.length,f=l/2.6;for(let S=0;S<l;S++)s[S]=.39894*Math.exp(-.5*S*S/(f*f))/f});let Xe=Js({THREE:e}),{toSun:He,EARTH:ve,MARS:N,C0:C,L0:M}=Xe,m=Ds({THREE:e,scene:R,renderer:P,toSun:He,EARTH:ve,MOON:Xe.moonAt(-1,new e.Vector3),MARS:N,files:A.tex});m.moon.material.uniforms.uRelief.value=.35,m.mars.material.uniforms.uRelief.value=.4;let T=null,ee=Ms({THREE:e,scene:R,starsUrl:A.stars,milkyUrl:A.milky,milkyWayIntensity:.14}).then(a=>{T=a}).catch(()=>{}),z=new e.DirectionalLight(16773596,2.4);z.position.copy(He).multiplyScalar(100);let ce=new e.AmbientLight(2240580,.35),k=new e.HemisphereLight(16763030,5909012,1.4);k.intensity=0,R.add(z,z.target,ce,k);let d=ei({THREE:e,renderer:P,scene:R,cam:y,planets:m,sunLight:z,ambient:ce,hemi:k,files:A.jezero,HIGH:w,lateRockets:a=>Go("colony",()=>pa(a.group)),lodPath:()=>{let a=[];for(let s=0;s<=48;s++){let l=new e.Vector3,f=.6+(Po-.6)*s/48;b.getPoint(p(f),l),Ft(f,l,!0),a.push(l.sub(W))}return a}}),B=d.group,W=new e.Vector3(fo.x,fo.y,fo.z),Z=a=>{let s=document.createElement("canvas");s.width=s.height=256;let l=s.getContext("2d"),f=l.createRadialGradient(128,128,0,128,128,128);return a.forEach(([S,D])=>f.addColorStop(S,D)),l.fillStyle=f,l.fillRect(0,0,256,256),new e.CanvasTexture(s)},j=new e.Sprite(new e.SpriteMaterial({map:Z([[0,"rgba(255,255,255,1)"],[.12,"rgba(255,236,200,0.9)"],[.35,"rgba(255,170,80,0.25)"],[1,"rgba(0,0,0,0)"]]),color:16777215,blending:e.AdditiveBlending,depthWrite:!1,transparent:!0,fog:!1}));R.add(j);let ae=new e.PointLight(0,0);ae.visible=!1,R.add(ae);let we=()=>E.resetMotion(),xe=new e.Vector3(0,4e4,0),he=Ks({THREE:e,scene:R,renderer:P,sunLight:z,hemi:k,ORIGIN:xe,earthU:m.earth.material.uniforms,ortho:A.ortho}),ze=Zs({THREE:e,parent:he.group,high:w}),pe=.012,et=10/6371e3,Ee=e.MathUtils.degToRad(La.lat),lt=(La.lon+180)/360,xt=new e.Vector3(-Math.cos(2*Math.PI*lt)*Math.cos(Ee),Math.sin(Ee),Math.sin(2*Math.PI*lt)*Math.cos(Ee)),Dt=Math.atan2(xt.z,xt.x)-Math.atan2(C.z,C.x),wt=xt.clone().applyAxisAngle(new e.Vector3(0,1,0),Dt).multiplyScalar(10),Vt=wt.clone().normalize(),Gt=Xe.spaceCam,Mt=zs({THREE:e,SITE_ROT:dr,AUS:wt,U_PER_M:et,C0:C,L0:M,spaceCam:Gt}),te={pos:new e.Vector3,look:new e.Vector3,up:new e.Vector3},Le=Mt.LAMH,tt=Mt.LAM1,ot={},$e={pos:new e.Vector3,look:new e.Vector3,up:new e.Vector3},Ze=(a,s)=>{let l=Math.log(a),f=Mt.k.yA,S=Mt.k.yH;for(let D=0;D<50;D++){let re=(f+S)/2;Mt.at(re,$e),$e.lam<l?f=re:S=re}return Mt.at((f+S)/2,s)},n=[15,0,-135],u=(a,s,l)=>[n[0]+a*Math.sin(s*Math.PI/180),l,n[2]+a*Math.cos(s*Math.PI/180)],O=[[io,[2200,2600,900],[-3200,0,-200],50],[.52,[1400,1500,700],[-1400,0,-300],48],[.57,[750,700,550],[-250,0,-250],46],[.62,u(600,28,260),[15,30,-135],42],[.72,u(500,32,190),[15,34,-135],40],[.8,u(420,24,130),[10,38,-130],40],[.88,u(350,15,80),[-5,44,-125],42],[1,u(450,13,85),[-15,52,-118],45],[1.12,u(600,14,115),[-20,60,-115],50]].map(([a,s,l,f])=>({p:a,pos:new e.Vector3(...s).add(W),look:new e.Vector3(...l).add(W),fov:f})),b=new e.CatmullRomCurve3(O.map(a=>a.pos),!1,"centripetal"),v=new e.CatmullRomCurve3(O.map(a=>a.look),!1,"centripetal"),X=O.map(a=>a.p),p=an(b,X,void 0,0),Y=an(v,X,void 0,0),oe=xo(X,O.map(a=>a.fov),void 0,0),q=(()=>{let a=xo([.49,.62,.88,.9,1.12],[0,.1,.8,.83,1]);return s=>s<=.49?0:s>=1.12?1:Lt(a(s))})(),Q=.83,Ne=new e.Vector3,ct=new e.Vector3,Ue=new e.Vector3($t.build[0],0,$t.build[1]).add(W),Fe=new e.Vector3;function K(a,s){let l=d.api&&d.api.rockets,f=l&&l.launch;if(f&&f.pos)return s.copy(f.pos);let S=Math.max(0,a-Q),D=4800*S*S*(1+4*S),re=25e-5*D*D;return s.set($t.build[0]-.952*re,26+D,$t.build[1]-.305*re).add(W)}let se=a=>Math.asin(e.MathUtils.clamp(a.y/Math.max(1e-6,a.length()),-1,1)),ne=a=>Math.atan2(Math.sin(a),Math.cos(a));function ht(a,s,l,f){let S=Math.min(Math.max(a,io),Po);b.getPoint(p(S),s),v.getPoint(Y(S),l);let D=un(S,oe(S),y.aspect),re=pt(f,Q+.002,Q+.045);if(re>0){let Re=e.MathUtils.degToRad(D/2),Ge=Ne.copy(l).sub(s),_e=Ge.length();K(f,ct).sub(s);let nt=se(Ge),ft=se(ct),at=se(Fe.copy(Ue).sub(s)),dt=.3+1.1*pt(Oo,0,ii*.6),Se=gt(nt,Math.min(Math.max(nt,ft-.5*Re),at+dt*Re),re),rt=Math.atan2(Ge.x,Ge.z),mt=rt+ne(Math.atan2(ct.x,ct.z)-rt)*.55*re;l.set(Math.cos(Se)*Math.sin(mt),Math.sin(Se),Math.cos(Se)*Math.cos(mt)).multiplyScalar(_e).add(s)}return D}let kt=document.querySelector("[data-foot-canvas]")||document.querySelector("[data-foot]"),Yt=[.86,Po],Ut=[.98,Po],qt=[.86,.95],mo=[1,Po],Lo=.5,V=-.3,H=kt?(()=>{let a=Yr(0,0),s=Yr($t.build[0],$t.build[1]),l=Math.atan2(s[1]-a[1],s[0]-a[0])-Math.atan2($t.build[1],$t.build[0]),f=Math.cos(l),S=Math.sin(l),D=-ls(a[0],a[1]),re=(ft,at,dt,Se)=>{let rt=ft-a[0],mt=dt-a[1];return Se.set(rt*f+mt*S,at+D,-rt*S+mt*f).add(W)},Re=Qr(16,9),Ge={toCol:re,eye:re(...Re.eye,new e.Vector3),look:new e.Vector3,q:new e.Quaternion,c:0,e:1,ok:!1},_e=Math.sin(Re.sunAz),nt=-Math.cos(Re.sunAz);return Ge.sunAz=Math.atan2(-_e*S+nt*f,_e*f+nt*S),Ge.rE=Math.hypot(Ge.eye.x-W.x,Ge.eye.z-W.z),Ge.aE=Math.atan2(Ge.eye.z-W.z,Ge.eye.x-W.x),Ge})():null,ye=(a,s,l=!1)=>H&&(l||H.ok)?ma(a,s[0],s[1]):0,je=new e.Matrix4,Pe=new e.Vector3(0,1,0);function ut(){if(!H)return;let a=kt.clientWidth,s=kt.clientHeight;if(H.ok=a>0&&s>0,!H.ok)return;let l=Qr(a,s),f=Math.tan(l.vfov*Math.PI/360);H.toCol(...l.look,H.look),je.lookAt(H.eye,H.look,Pe),H.q.setFromRotationMatrix(je),H.e=2*f*h/s,H.c=f+H.e/2}function Ft(a,s,l=!1){let f=ye(a,Yt,l);if(f<=0)return s;let S=s.x-W.x,D=s.z-W.z,re=Math.atan2(D,S),Re=gt(Math.hypot(S,D),H.rE,f),Ge=re+ne(H.aE-re)*f;return s.set(W.x+Re*Math.cos(Ge),gt(s.y,H.eye.y,ye(a,Ut,l)),W.z+Re*Math.sin(Ge))}let Rt=new e.Quaternion,zt=new e.Vector3;function Ct(a,s){let l=ye(a,qt),f=ye(a,mo);Ft(a,bt),y.position.copy(bt);let S=2*Math.tan(s*Math.PI/360),D=gt(gt(-fn(a,y.aspect)*S,0,l),H.c,f),re=S**(1-f)*H.e**f;K(lo,zt).sub(bt);let Re=se(zt)-Math.atan(D-re/2+Lo*re),Ge=Math.atan2(zt.x,zt.z);zt.set(Math.cos(Re)*Math.sin(Ge),Math.sin(Re),Math.cos(Re)*Math.cos(Ge)).add(bt),je.lookAt(bt,zt,Pe),Rt.setFromRotationMatrix(je),y.quaternion.slerp(Rt,l).slerp(H.q,f),Ke(D,re),da(e.MathUtils.clamp((bt.y-fo.y)*.08,.1,30),9e3)}function It(a){let s=ye(a,Yt);if(s<=0)return;let l=d.sun,f=gt(Math.asin(e.MathUtils.clamp(l.y,-1,1)),V,ye(a,mo)),S=Math.atan2(l.z,l.x),D=S+ne(H.sunAz-S)*s;l.set(Math.cos(f)*Math.cos(D),Math.sin(f),Math.cos(f)*Math.sin(D))}function Ke(a,s){let l=Math.abs(a)+s/2,f=2*l/s,S=g*f,D=h*f;y.fov=2*Math.atan(l)*180/Math.PI,y.setViewOffset(S,D,(S-g)/2,(l-a-s/2)*h/s,g,h),Uo=!0}let qe=new e.Vector3(-.78,.42,.46).normalize(),Bt=new e.Vector3,vo=new e.Quaternion,ie=new e.Mesh(new e.PlaneGeometry(30,30),new e.ShaderMaterial({uniforms:{uR:{value:6},uL2:{value:new e.Vector2(qe.x,qe.y).normalize()},uI:{value:1.5}},vertexShader:"varying vec2 vQ; void main(){ vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform float uR, uI; uniform vec2 uL2; varying vec2 vQ;
    void main(){ float q = length(vQ), d = max(q / uR - 1., 0.); vec2 dir = vQ / max(q, 1e-4);
      float side = smoothstep(-0.6, 1., dot(dir, uL2));
      // a thin dusty atmosphere hugging the limb (Mars' dust haze tops out ~1% of its radius up), much stronger on the lit side:
      // a narrow warm rim, not a soft disc. The inner term sits over the geometric edge so the limb never reads as a cut-out
      float g = exp(-d * 120.) * 0.75 + exp(-d * 34.) * 0.16 + exp(-d * 9.) * 0.012;
      float edge = 1. - smoothstep(11., 15., max(abs(vQ.x), abs(vQ.y))); // fade before the plane's edge: its square never shows on black
      gl_FragColor = vec4(vec3(1.0, 0.56, 0.28) * g * side * side * uI * edge, 0.); }`,transparent:!0,depthWrite:!1,blending:e.CustomBlending,blendSrc:e.OneFactor,blendDst:e.OneFactor}));{let a=m.marsAtmo.material.uniforms;a.uBetaR.value.multiplyScalar(.25),a.uSunCol.value.set(1,.86,.66),a.uK.value=15}ie.position.copy(N),ie.renderOrder=3,ie.frustumCulled=!1,R.add(ie);function De(a,s){Xe.marsQ(a,m.mars.quaternion),Bt.copy(qe).applyQuaternion(y.quaternion),m.marsAtmo.material.uniforms.uSun.value.copy(Bt),vo.copy(m.mars.quaternion).invert(),m.mars.material.uniforms.uSun.value.copy(Bt).applyQuaternion(vo);let l=y.position.distanceTo(Je);ie.quaternion.copy(y.quaternion),ie.material.uniforms.uR.value=6/Math.sqrt(Math.max(.05,1-36/(l*l)))}let Oe={uPx:{value:1},uI:{value:0}},Ie=new e.Points(new e.BufferGeometry().setAttribute("position",new e.BufferAttribute(new Float32Array(3),3)),new e.ShaderMaterial({uniforms:Oe,vertexShader:"uniform float uPx; void main(){ gl_PointSize = uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform float uI; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r2 = dot(q, q); if (r2 > 1.) discard;
      gl_FragColor = vec4(vec3(1.0, 0.52, 0.3) * (exp(-r2 * 10.) + exp(-r2 * 3.) * 0.1) * uI, 1.); }`,transparent:!0,depthWrite:!1,blending:e.AdditiveBlending}));Ie.frustumCulled=!1,Ie.renderOrder=1,R.add(Ie);let Je=N.clone(),Ot=[m.mars,m.marsAtmo,ie];function vt(a,s){let l=s?Xe.marsFar(a):1;Je.copy(N).sub(y.position).multiplyScalar(l).add(y.position),m.mars.position.copy(Je),m.marsAtmo.position.copy(Je),m.marsAtmo.material.uniforms.uCenter.value.copy(Je),ie.position.copy(Je),Ie.position.copy(Je);let f=6/Je.distanceTo(y.position)*h/2/Math.tan(y.fov*Math.PI/360),S=s?1-pt(f,1.2,4):0;for(let D of Ot)D.visible=s&&f>.9;return Ie.visible=S>.001,Oe.uI.value=5*S,Oe.uPx.value=9*P.getPixelRatio(),f}let Tt=[m.earth,m.clouds,m.moon,m.mars,m.earthAtmo,m.marsAtmo,ie,Ie],eo=[m.earth,m.clouds,m.moon,m.earthAtmo],it=null,St=a=>a.getBoundingClientRect();function to(){g=Math.max(1,t.clientWidth),h=Math.max(1,t.clientHeight);let a=St(r),s=h,l={};for(let Se in i){if(!i[Se])continue;let rt=St(i[Se]),mt=i[Se].firstElementChild,jt=mt?St(mt):rt;l[Se]={top:rt.top-a.top,h:rt.height,tc:(jt.top+jt.bottom)/2-a.top}}let f=(Se,rt=0)=>l[Se].tc-s/2+rt*s,S=(Se,rt)=>l[Se].top+rt*l[Se].h-s/2,D=Math.max(1,a.height-s),re=g<768&&h>g?-.12:0,Re=1.9,Ge=(f("title",0)-f("earth",re))/s,_e=Math.min(1,Ge/Re),nt=_e**.6,ft=Math.max(0,Math.min(Math.sqrt(_e),(Ge-.5*nt-.15*_e)/.7)),at=[[f("earth",re-.6),-1],[f("earth",re),-.9],[f("earth",re+.7*ft),-.64],[f("title",-.5*nt),-.15],[f("title",0),0],[f("reind",0),.26],[S("colony",0),.62],[S("colony",1),.9],[D,Po]];for(let Se=1;Se<at.length;Se++)at[Se][0]<=at[Se-1][0]+1&&(at[Se][0]=at[Se-1][0]+1);it={vh:s,yEnd:D,S:tr(at),sc:l};{let Se=at[0][0],rt=D;for(let mt=0;mt<50;mt++){let jt=(Se+rt)/2;it.S(jt)<li?Se=jt:rt=jt}it.ySol=(Se+rt)/2}Xe.layout({S:it.S,yE:at[0][0],y1:D,vh:s});let dt=[l.austin.top-s,f("austin",0),f("austin",.5),at[0][0]];for(let Se=dt.length-2;Se>=0;Se--)dt[Se]>=dt[Se+1]-1&&(dt[Se]=dt[Se+1]-Math.max(1,.25*s));Mt.layout({yA:dt[0],yT:dt[1],yX:dt[2],yE:dt[3],S:it.S}),ze.layout(Ze,g/h),ui(),fi(),bo(),ut()}function bo(){let a=r.nextElementSibling;for(;a&&(a.offsetHeight===0||getComputedStyle(a).display==="none");)a=a.nextElementSibling;let s=f=>{let S=f&&getComputedStyle(f).backgroundColor.match(/[\d.]+/g);return S&&(S.length<4||+S[3]>.5)?S:null},l=null;for(let f=a,S=0;f&&!l&&S<3;f=f.firstElementChild,S++)l=s(f);for(let f=r.parentElement;f&&!l;f=f.parentElement)l=s(f);l=l||[0,0,0],po.el=a,po.col[0]=l[0]/255,po.col[1]=l[1]/255,po.col[2]=l[2]/255}let Zt=null,gn=()=>g<768?24:40;function ui(){Zt=null;let a=i.title,s=a&&a.querySelector('[data-split="left"]'),l=a&&a.querySelector('[data-split="right"]');if(!s||!l)return;let f=s.parentElement;s.style.transform=l.style.transform="";let S=St(f),D=St(s),re=St(l),Re=Math.abs((D.top+D.bottom)/2-(re.top+re.bottom)/2)<D.height*.5,Ge=g>=768,_e=(Ge?vc:mc)*h;if(Re){let nt=re.left-D.right,ft;if(Ge){ft=Math.max(.05*h,Math.min(_e,nt/2/(1+pn)));let at=Math.max(0,nt/2-ft*(1+pn));s.style.transform=`translate3d(${at}px,0,0)`,l.style.transform=`translate3d(${-at}px,0,0)`}else ft=Math.max(.05*h,Math.min(_e,(nt/2-gn())/1.08));Zt={Ls:s,Rs:l,h2:f,x:(D.right+re.left)/2-S.left,y:(D.top+D.bottom+re.top+re.bottom)/4-S.top,r:ft}}else{let nt=Math.min(_e,.4*g),ft=Ge?nt*(1+pn):nt*1.08+gn(),at=re.top-D.bottom,dt=Ge?ft-at/2:Math.max(0,ft-at/2);s.style.transform=`translate3d(0,${-dt}px,0)`,l.style.transform=`translate3d(0,${dt}px,0)`,Zt={Ls:s,Rs:l,h2:f,x:((D.left+D.right)/2+(re.left+re.right)/2)/2-S.left,y:(D.bottom+re.top)/2-S.top,r:nt}}}let ao=null;function fi(){ao=null;let a=i.reind&&i.reind.firstElementChild;if(!a)return;let s=document.createRange();s.selectNodeContents(a);let l=0;for(let re of s.getClientRects())re.width>1&&(l=Math.max(l,re.right));let f=St(t),S=g-(l-f.left),D=Math.min(.21*h,.4*g);if(g>=768&&S>2.2*D){let re=Math.min(D,(S/2-24)/1.08);ao={x:l-f.left+S/2,y:h/2,r:re}}else{let re=St(a).height,Re=h<500?12:24,Ge=h/2-re/2-24-.04*h,_e=Zt?Zt.r*(1+ni*na[1]):0,nt=Math.max(.05*h,Math.min(D,.16*h,Ge/2.38),Math.min(_e,(g>=768?.2:.16)*h));ao={x:g/2,y:Math.max(1.12*nt,Math.min(.3*h,h/2-re/2-Re-1.19*nt)),r:nt}}}let Wt=0,pr=0,Ye=-1,ko=0,Pt="site",Ko="",xc=!1,sa=!0,Oa=!1,hi=!1,ia=0,Ba=0,la=0,gr=null,xn=0,xr=0,Fo=!0,bn=!1,Xt=!1,Oo=0,ca=0,ua=0,lo=0,Va=1,Bo=!1,fa=null,di=3,mi=3,po={k:0,col:[0,0,0],el:null},br=new e.Vector3,wr=new e.Vector3,wn=new e.Vector3,Na={x:0,y:0},co={x:0,y:0},vi=.05,yr=new URLSearchParams(location.search).get("touch"),Ua=matchMedia("(pointer: coarse)"),Mr={on:yr?yr==="1":Ua.matches},Vo=0,yn=()=>{yr||(Mr.on=Ua.matches,Vo=0)};Ua.addEventListener?.("change",yn);let Mn=a=>{Na.x=a.clientX/innerWidth-.5,Na.y=a.clientY/innerHeight-.5};addEventListener("mousemove",Mn,{passive:!0});let bt=new e.Vector3,oo=new e.Vector3,ro=new e.Vector3,pi=new e.Vector3,Ia=new e.Vector3,ha=new e.Vector3(0,1,0),No=new e.Vector3,gi=new e.Color(16773596),da=(a,s)=>{(y.near!==a||y.far!==s)&&(y.near=a,y.far=s,y.updateProjectionMatrix())},Ga={g:0,t:0},Yo={lam:0,t:0,sinE:1,proj:1,pr:1},Sr={t:0,intro:1,camPos:bt,spin:0,hole:Vt},wo={dt:0,t:0,focus:0,aperture:0,maxblur:0,ca:0},xi=new e.Vector3,Ta={k:0,mb:0};function Ar(a){let s=z.shadow.camera;z.shadow.normalBias=a?.1:.35,a?(s.left=-160,s.right=160,s.top=80,s.bottom=-80,s.near=50,s.far=900,ce.intensity=.03):(s.left=-390,s.right=390,s.near=60,s.far=1300,z.color.copy(gi)),s.updateProjectionMatrix()}let Uo=!1,ma=(a,s,l)=>Jt(Lt((a-s)/(l-s)));function bi(a,s){let l=a&&Zt?ma(Ye,-.15,-.02)*(1-ma(Ye,.04,.12)):0,f=a&&ao?ma(Ye,na[0],na[1])*(1-ma(Ye,na[2],na[3])):0,S=()=>{s?(y.setViewOffset(g,h,0,s*h,g,h),Uo=!0):Uo&&(Uo=!1,y.clearViewOffset())};if(l<=0&&f<=0)return S();let D=Math.tan(y.fov*Math.PI/360);y.updateMatrixWorld(),No.copy(N).applyMatrix4(y.matrixWorldInverse);let re=No.length();if(No.z>-6.2||re<6.2)return S();let Re=No.x/-No.z/(D*y.aspect),Ge=No.y/-No.z/D,_e=g/2+Re*g/2,nt=h/2-Ge*h/2,ft=Math.tan(Math.asin(6.05/re))/D*h/2,at=_e,dt=nt-s*h,Se=1+ni*Ye;if(l>0&&f>0){let rt=Math.min(1,l+f),mt=f/(l+f),jt=St(Zt.h2),To=St(t);ft=gt(ft,gt(Zt.r,ao.r,mt)*Se,rt),at=gt(at,gt(jt.left-To.left+Zt.x,ao.x,mt),rt),dt=gt(dt,gt(h/2,ao.y,mt),rt)}else{if(g<992&&f>0&&Ye>na[2]){let rt=ao.r*Se,mt=ft-rt;ft=.5*(ft+rt+Math.sqrt(mt*mt+.01*rt*rt*f))}if(l>0){let rt=St(Zt.h2),mt=St(t);ft=gt(ft,Zt.r*Se,l),at=gt(at,rt.left-mt.left+Zt.x,l),dt=gt(dt,h/2,l)}f>0&&(ft=gt(ft,ao.r*Se,f),at=gt(at,ao.x,f),dt=gt(dt,ao.y,f))}{let rt=Math.max(6.6/re,6.05/Math.sin(Math.atan(ft*2*D/h))/re);bt.sub(N).multiplyScalar(rt).add(N),y.position.sub(N).multiplyScalar(rt).add(N),y.updateMatrixWorld()}y.setViewOffset(g,h,-(at-_e),-(dt-nt),g,h),Uo=!0}let go={inCol:!1,cam:y,t:0,dt:0,alt:0,fog:R.fog,e:0};function wi(a,s,l){let f=Lt((Ye-Ht)/(ka-Ht));go.inCol=a,go.sunDir=d.sun,go.night=d.night,go.t=s,go.dt=l,go.e=f,go.fog=R.fog,go.alt=a?y.position.y-fo.y:y.position.distanceTo(N),m.entry(f,go)}let Cr=[0,0],va={entry:-1,gR:-1,plume:null};function yi(a){let s=a&&d.api&&d.api.rockets,l=s&&s.launch,f=a?lo:-1;va.entry=Ye>Ht&&Ye<ka?(Ye-Ht)/(ka-Ht):-1,va.gR=f,va.plume=null,l&&l.base&&f>=.78&&(Ia.copy(l.base).project(y),Ia.z<1&&(Cr[0]=Ia.x*.5+.5,Cr[1]=Ia.y*.5+.5,va.plume=Cr)),E.lensFrame(va);let S=l&&l.fx,D=E.fx;S&&D&&(S.flash>D.flash&&(D.flash=S.flash),S.heat>D.heat&&(D.heat=S.heat),S.bloom>D.bloom&&(D.bloom=S.bloom))}let Sn="",An="",Cn=o&&o.root&&+o.root.dataset.solFrom||1,Mi=o&&o.root&&+o.root.dataset.solTo||206;function Si(){if(!o||!o.root)return;let a=pt(Ye,.4,.43)*(1-pt(Ye,.57,.61)),s=pt(Wt,it.yEnd,it.yEnd+.25*it.vh),l=pt(Ye,li,.06)*(1-a)*(1-s),f=l.toFixed(3);f!==An&&(An=f,o.root.style.opacity=f,o.root.style.visibility=l>.005?"":"hidden");let S=Lt((Wt-it.ySol)/Math.max(1,it.yEnd-1-it.ySol)),D=String(Cn+Math.floor((Mi-Cn)*S+1e-6)).padStart(4,"0");D!==Sn&&o.value&&(Sn=D,o.value.textContent=D)}let Dn=-1,zn="",Dr={p:0,beat:""},Ai=new CustomEvent("tf:film",{detail:Dr}),Pn=()=>Ye<-.55?ko<1?"austin":"earth":Ye<.12?"mars-title":Ye<.42?"reindustrialize":Ye<.88?"colony":"launch";function Ci(a){it||to();let s=la,l=-St(r).top;if(sa||Math.abs(l-Wt)>2*it.vh)Wt=l,pr=0,Vo=0,sa=!1,we();else{let st=Wt;if(Mr.on){let yt=2/vi,At=yt*a,Qt=1/(1+At+.48*At*At+.235*At*At*At),uo=Wt-l,ba=(Vo+yt*uo)*a;Vo=(Vo-yt*ba)*Qt,Wt=l+(uo+ba)*Qt,Math.abs(Wt-l)<.5&&Math.abs(Vo)<20&&(Wt=l,Vo=0)}else window.lenis?Wt=l:Wt+=(l-Wt)*(1-Math.exp(-a/.05));pr=a>0?(Wt-st)/a:0}co.x+=(Na.x-co.x)*a*2,co.y+=(Na.y-co.y)*a*2,Mt.at(Wt,te),ko=te.s,Ye=Math.min(Po,Math.max(-1,it.S(Wt))),ko<1&&(Ye=-1);let f=ko<1,S=te.lam;Pt=f?te.world:Ye>=io?"colony":"space";{let st=Wt>=it.yEnd-2,yt=st?si:Oo>0?-2.5*si:0;ca+=(yt-ca)*(1-Math.exp(-a/pc)),Oo=Math.min(ii,Math.max(0,Oo+ca*a)),Oo<=0&&ca<0&&(ca=0),ua=q(Ye),lo=ua+Oo*pt(ua,.95,1)}po.k=pt(Wt-it.yEnd,-.3*it.vh,0),ko>.6&&m.loadDeferred("moon"),Ye>-.9&&m.loadDeferred("mars"),Ye>kn&&Bn(),Pt==="colony"?d.ensure():Ye>kn&&Vn();let D=Pt==="colony",re=Pt==="site",Re=f?0:pt(Ye,-1,-.92),Ge=46,_e=30;if(ha.set(0,1,0),re){let st=te.dist,yt=1-te.upk;ro.copy(te.pos),ro.x+=co.x*3*yt,ro.z+=co.y*2*yt,bt.copy(ro).add(xe),oo.copy(te.look).add(xe),ha.copy(te.up),Ge=te.fov,_e=st,xn=st,da(Math.max(.3,st*.004),st*8+3e3),Ga.g=te.g,Ga.hour=te.hour,Ga.t=s,gr=he.update(Ga);{let Qt=P.getPixelRatio();Yo.lam=S,Yo.t=s,Yo.sinE=gr.sinE,Yo.pr=Qt,Yo.proj=h*Qt/(2*Math.tan(e.MathUtils.degToRad(Ge)/2)),ze.update(Yo)}he.follow(ro,st),R.fog.near=1e8,R.fog.far=1e9,k.intensity*=1-pt(S,Math.log(3e3),Math.log(6e4));let At=gr.night;E.trails.enabled=w&&fe&&At>.02,E.trails.amount=.65*At}else if(Pt==="globe")bt.copy(te.pos),oo.copy(te.look),Ge=te.fov,_e=te.dist*et,da(Math.min(.1,Math.max(5e-4,_e*.04)),9e3);else if(D){Ge=ht(Ye,bt,oo,lo),bt.x+=co.x*8*Re,bt.y-=co.y*5*Re,_e=bt.distanceTo(oo);let st=d.api&&d.api.rockets&&d.api.rockets.launch;if(st&&st.burn>.004){_e=gt(_e,bt.distanceTo(st.pos),pt(lo,Q,Q+.03));let yt=st.shake*bt.distanceTo(oo)*.0022;if(yt>1e-4){br.copy(oo).sub(bt).normalize(),wr.crossVectors(br,ha).normalize(),wn.crossVectors(wr,br);let At=Math.sin(s*31)*.6+Math.sin(s*57+1.7)*.4,Qt=Math.sin(s*37+.6)*.6+Math.sin(s*71+2.9)*.4;oo.addScaledVector(wr,At*yt).addScaledVector(wn,Qt*yt)}}da(e.MathUtils.clamp((bt.y-fo.y)*.08,.1,30),9e3)}else Ge=Gt(Ye,bt,oo,ha),Ge=un(Ye,Ge,y.aspect),_e=gt(bt.distanceTo(wt),bt.distanceTo(oo),pt(Ye,-1,-.92)),da(.1,12e3);re||(E.trails.enabled=!1);{let st=f?pt(S,Math.log(450),Math.log(3600))*(1-pt(S,14,15.9)):0;E.motion.shutter=.6+2.4*st,E.motion.maxLen=.035+.11*st}if(E.auto.enabled=!f,f?(P.toneMappingExposure=Ps(sr(te.hour,ot).sinE,S),E.snapExposure()):(P.toneMappingExposure=1.05,E.auto.min=.55),Pt!==Ko){he.group.visible=re,B.visible=D;let st=!re&&!D;Tt.forEach(yt=>yt.visible=st),ae.visible=st,Ar(re),E.motion.cutDist=Pt==="site"||Pt==="globe"?1e12:400,E.ao.enabled=re&&w,(Ko==="site"&&Pt==="globe"||Ko==="")&&E.resetMotion(),Ko=Pt,Fo=!0,P.compile(Lr,y,R)}if(Pt==="space"){let st=Ye>-.12;for(let yt of eo)yt.visible=!st}let nt=D?d.sun:He,ft=D&&d.api.build(ua,s,lo);if(D&&It(Ye),D){let st=d.api.rockets;st&&st.setKeep&&st.keep!==be&&(st.keep=be,st.setKeep(be))}if(Pt!=="site"&&Pt!=="globe"&&wi(D,s,a),!D&&!re&&(R.fog.near=1e8,R.fog.far=1e9,z.intensity=2.4,ce.intensity=.35,k.intensity=0),xr++,re)(Fo||z.intensity>.01&&(xn<2500||xr%10===0))&&(P.shadowMap.needsUpdate=!0,Fo=!1);else if(D){let st=Bo?Math.max(Va,mi):Va,yt=!ft&&de(),At=yt?Math.max(st,di):st;(Fo||(ft||yt)&&xr%At===0||!Bo&&ft)&&(P.shadowMap.needsUpdate=!0,Fo=!1)}else z.target.position.set(0,0,0),z.position.copy(nt).multiplyScalar(100);let at=bt.distanceTo(oo);f||(ro.set(Math.sin(s*.21)*.6+Math.sin(s*.53+1.3)*.25,Math.sin(s*.17+2.1)*.5+Math.sin(s*.41)*.2,Math.sin(s*.13+4)*.4).multiplyScalar(at*.002*Re),Pt==="space"&&(ro.x+=co.x*2.2*Re,ro.y-=co.y*1.4*Re,Xe.drift(Ye,bt,ro)),bt.add(ro)),y.up.copy(ha),Math.abs(y.fov-Ge)>5e-4&&(y.fov=Ge,y.updateProjectionMatrix()),y.position.copy(bt),y.lookAt(oo),D&&ye(Ye,Yt)>0?(Ct(Ye,Ge),_e=gt(_e,bt.distanceTo(K(lo,pi)),ye(Ye,Yt))):bi(Pt==="space",Pt==="globe"||Pt==="site"?0:fn(Ye,y.aspect)),!re&&!D&&vt(Ye,Pt==="space"),Sr.t=s,Sr.spin=Dt-s*pe+(f?0:(Ye+1)*.5),m.update(Sr),(Pt==="space"||Pt==="globe")&&Ye<-.12&&m.moon.position.copy(Xe.moonAt(Ye,xi)),Pt==="space"&&De(s,Ye),m.mars.material.uniforms.uDomes.value=1-pt(bt.distanceTo(N),14,30),T&&(T.update(bt),T.group.visible=!D&&!re);let dt=Pt==="globe"?Lt((S-Le)/(tt-Le)):1;j.visible=!re,j.position.copy(bt).addScaledVector(nt,1600);let Se=Math.max(0,ro.copy(oo).sub(bt).normalize().dot(nt)),rt=pt(dt,.55,1)*(.25+Se*.9)*(D?.22*(1-pt(d.sun.y,.02,-.04)):0);j.scale.setScalar(260*rt+40),j.material.opacity=Math.min(1,rt*1.3),Me.strength=.6+rt*.3;{let st=1-pt(_e,2,4),yt=f?0:pt(Ye,-1,-.92),At=D?1:pt(Ye,Ht,io),Qt=D?pt(lo,Q-.01,Q+.03):0,uo=gt(gt(4e-4,.003+.017*st,yt),gt(.006,.0022,Qt),At),ba=gt(gt(8e-4,.0018+.0032*st,yt),gt(.0042,.0024,Qt),At);wo.dt=a,wo.t=s,wo.focus=_e,wo.aperture=uo/_e,wo.maxblur=w?ba:0,wo.ca=.012,Ta.k=uo,Ta.mb=ba}if(yi(D),re&&i.austin&&i.austin.firstElementChild){let st=St(i.austin.firstElementChild),yt=St(t),At=st.bottom>yt.top&&st.top<yt.bottom;E.scrim(((st.left+st.right)/2-yt.left)/g,1-((st.top+st.bottom)/2-yt.top)/h,.66*st.width/g+.05,.8*st.height/h+.07,At?.45*(1-te.upk):0)}else E.scrim(.5,.5,1,1,0);ke();let mt=D?ye(Ye,Yt):0;E.edge(po.k,fa||po.col,gt(Math.max(.3,160/h),Math.max(.15,120/h),mt),D?(fa?.42:.3)*po.k*pt(lo,Q,Q+.05)*(1-mt):0),E.update(wo),Si(),E.render();let jt=Lt(Wt/it.yEnd),To=Math.round(jt*1e4),_o=Pn();(To!==Dn||_o!==zn)&&(Dn=To,zn=_o,Dr.p=jt,Dr.beat=_o,window.dispatchEvent(Ai))}let Io=window.requestIdleCallback?(a,s=700)=>requestIdleCallback(a,{timeout:s}):a=>setTimeout(a,120),Qo=300,Ln=!1,zr=400,kn=.3,yo=-1e9,Zo=!1,Wa=null,Fn=()=>{yo=performance.now()},On=["wheel","touchstart","touchmove","keydown","scroll","pointerdown"];for(let a of On)addEventListener(a,Fn,{passive:!0,capture:!0});let Di=document.readyState==="complete"?Promise.resolve():new Promise(a=>addEventListener("load",()=>a(),{once:!0})),Pr=()=>new Promise(a=>{let s=0,l=0,f=!1,S=Re=>{f||(f=!0,clearTimeout(s),l&&window.cancelIdleCallback&&cancelIdleCallback(l),Wa=null,a(Re))};Wa=()=>S(!1);let D=()=>{if(l=0,!f){if(Zo||Xt)return S(!1);performance.now()-yo<zr?re():S(!0)}},re=()=>{if(Zo||Xt)return S(!1);let Re=performance.now()-yo;if(Re<zr){s=setTimeout(re,zr-Re+8);return}window.requestIdleCallback?l=requestIdleCallback(D,{timeout:200}):s=setTimeout(D,60)};re()}),Bn=()=>{Zo||(Zo=!0,Wa&&Wa())};function Vn(){if(Ln||d.done)return;Ln=!0;let a=l=>{if(!Xt){if(l&&!l.didTimeout&&l.timeRemaining&&l.timeRemaining()<8)return Io(a,Qo);d.step()?Io(Xn,Qo):Io(a,Qo)}};if(Jo)return Io(a,Qo);(async()=>{await Di;for(let l=1;!Xt&&!d.done;l++){if(await Pr(),Xt)return;let f=performance.now(),S=P.info.programs.length,D=no?`start ${f.toFixed(0)} ms  canvas ${Or()?"on":"off"} screen  scrolled-500ms ${f-yo<500?"yes":"no"}`:"";no&&Vr.push({label:"build",t:f,since:f-yo,idle:!Zo});let re=d.step();if(le.warm(),no){let Re=P.info.programs.slice(S).map(Ge=>`${Ge.name||Br(Ge).type}`).join(", ");console.log(`[film warm] colony build chunk ${l} ${D}: ${(performance.now()-f).toFixed(0)} ms, +${P.info.programs.length-S} programs${Re?" ("+Re+")":""}`)}if(re)break;Zo&&await ga()}Xt||Xn()})()}function zi(){Xt||(m.loadDeferred("mars"),d.loadMaps(),Vn(),w&&(Nn=he.addShrouds({next:()=>new Promise(a=>Io(a,Qo)),alive:()=>!Xt}).catch(a=>(console.warn("TerraFirma film: no shroud.",a),null))))}let Nn=null,Pi=new e.WebGLRenderTarget(4,4,{type:e.HalfFloatType}),Un=a=>new Promise(s=>setTimeout(s,a)),Jo=G,Lr=new e.Object3D,pa=a=>{let s=a.parent,l=s?s.children.indexOf(a):-1;l>=0&&s.children.splice(l,1);try{return P.compileAsync(a,y,R)}finally{l>=0&&s.children.splice(l,0,a)}},Li=8,In=0,ga=()=>new Promise(a=>{if(typeof MessageChannel!="function"||!document.hidden&&performance.now()-In>50)return In=performance.now(),setTimeout(a,0);let s=new MessageChannel;s.port1.onmessage=()=>{s.port1.close(),a()},s.port2.postMessage(0)}),kr=a=>{let s=[];for(let l of a)l.traverse(f=>{f.material&&s.push(f)});return s},Gn={value:4096},Tn=a=>a.replace(/for\s*\(\s*int\s+(\w+)\s*=\s*(-?\d+)\s*;\s*\1\s*(<=|<)\s*(\d+)\s*;/g,(s,l,f,S,D)=>+D-+f+(S==="<="?1:0)>=3?`for (int ${l} = ${f}; ${l} ${S} min(${D}, uLoopCap);`:s),Wn=new WeakSet;function ki(a){if(!(!J||!a||Wn.has(a)||a.isRawShaderMaterial||!(a.isShaderMaterial||a.isMeshStandardMaterial)))if(Wn.add(a),a.onBeforeCompile===e.Material.prototype.onBeforeCompile){if(!a.isShaderMaterial)return;let s=Tn(a.fragmentShader);s!==a.fragmentShader&&(a.fragmentShader=`uniform int uLoopCap;
`+s,a.uniforms.uLoopCap=Gn)}else{let s=a.onBeforeCompile,l=a.customProgramCacheKey();a.onBeforeCompile=(f,S)=>{s.call(a,f,S);let D=Tn(f.fragmentShader);D!==f.fragmentShader&&(f.fragmentShader=`uniform int uLoopCap;
`+D,f.uniforms.uLoopCap=Gn)},a.customProgramCacheKey=()=>l+"|cap"}}let Fr=a=>{if(a.name)return a.name;for(let s=a.parent,l=0;s&&l<8;s=s.parent,l++)if(s.name)return s.name+">"+a.type;return a.type},Or=()=>{let a=t.getBoundingClientRect();return a.bottom>0&&a.top<(innerHeight||1)},Fi=/^(USE_|DOUBLE_SIDED|FLAT_SHADED|FLIP_SIDED|DEPTH_PACKING|TONE_MAPPING|ALPHATEST|ALPHAHASH|PREMULTIPLIED|OPAQUE|SHADOWMAP_TYPE_)/;function Br(a,s){let l=P.getContext(),f=l.getShaderSource(a.fragmentShader)||"",S=l.getShaderSource(a.vertexShader)||"",D=[];for(let at of(S+`
`+f).split(`
`)){let dt=/^#define ([A-Z][A-Z0-9_]*)\s*(\S*)\s*$/.exec(at);if(dt&&Fi.test(dt[1])){let Se=dt[1].replace(/^USE_/,"").replace(/^SHADOWMAP_TYPE_/,"shadow:").toLowerCase();D.includes(Se)||D.push(Se)}}if(s&&s.defines)for(let at in s.defines)D.push(at+"="+s.defines[at]);let re=at=>+(at.exec(f)||[0,0])[1],Re=re(/uniform DirectionalLight directionalLights\[ (\d+) \]/),Ge=re(/uniform PointLight pointLights\[ (\d+) \]/),_e=re(/uniform HemisphereLight hemisphereLights\[ (\d+) \]/),nt=re(/uniform sampler2D directionalShadowMap\[ (\d+) \]/);return Re&&D.push("dir"+Re),Ge&&D.push("pt"+Ge),_e&&D.push("hemi"+_e),nt&&D.push("dirshadow"+nt),{type:/#define SHADER_TYPE (\w+)/.exec(f)?.[1]||s&&s.type||"?",defs:D.join(" ").slice(0,110),lines:f.split(`
`).length,loops:(f.match(/\bfor\s*\(/g)||[]).length}}let Vr=no?[]:null;function jn(a){let s=performance.now(),l=Or(),f=s-yo<500;return console.log(`[film warm] ${a} start ${s.toFixed(0)} ms  canvas ${l?"on":"off"} screen  scrolled-500ms ${f?"yes":"no"}`),{label:a,slices:[],inScroll:0,onScr:0}}function Oi(a){a.slices.sort((s,l)=>l.ms-s.ms);for(let s of a.slices.slice(0,6)){let l=s.items.reduce((D,re)=>re.ms>D.ms?re:D),f=l.p?Br(l.p,l.m):null,S=l.m&&l.m.name||"-";console.log(`[film warm] ${a.label} slow ${s.ms.toFixed(0)} ms  ${S} (${f?f.type:l.m?l.m.type:"?"})${l.o&&!S.includes(Fr(l.o))?" obj="+Fr(l.o):""}${s.items.length>1?" +"+(s.items.length-1)+" leaves":""}${l.fresh?"":" (no new program)"}  ${f?f.defs+"  frag "+f.lines+" lines "+f.loops+" loops":""}`)}}async function ja(a,s,l,f=re=>P.compile(re,y,R),{idle:S=!1,info:D=re=>({o:re,m:re.material})}={}){let re=performance.now(),Re=new Set,Ge=P.info.programs.length,_e=0,nt=0,ft=0,at=0,dt=0;for(let rt of s){let mt=D(rt);for(let jt of Array.isArray(mt.m)?mt.m:mt.m?[mt.m]:[])jt.name||(jt.name=a+"."+(mt.o?Fr(mt.o):"fullscreen")),ki(jt)}let Se=no?jn(a):null;for(;_e<s.length&&!Xt;){let rt=!1;if(S&&(rt=await Pr(),Xt))break;let mt=performance.now(),jt=Se&&{ms:0,items:[]};ft++,Se&&(mt-yo<500&&at++,Or()&&dt++,Vr.push({label:a,t:mt,since:mt-yo,idle:rt})),l(()=>{do{let _o=s[_e++],st=Se?performance.now():0,yt=Se?P.info.programs.length:0,At=null;for(let Qt of f(_o)){let uo=P.properties.get(Qt).currentProgram;uo&&(uo.getUniforms(),Re.add(uo.cacheKey),Se&&!At&&P.info.programs.length>yt&&(At={p:uo,m:Qt}))}if(Se){let Qt=D(_o);jt.items.push({o:Qt.o,m:At?At.m:Qt.m,p:At?At.p:null,fresh:!!At,ms:performance.now()-st})}}while(_e<s.length&&performance.now()-mt<Li)});let To=performance.now()-mt;nt=Math.max(nt,To),le.warm(),Se&&(jt.ms=To,Se.slices.push(jt)),_e<s.length&&!rt&&await ga()}no&&(console.log(`[film warm] ${a}: ${Re.size} programs (${P.info.programs.length-Ge} compiled new), ${s.length} leaves, ${(performance.now()-re).toFixed(0)} ms, longest slice ${nt.toFixed(0)} ms, ${ft} slices, ${at} started within 500 ms of input, ${dt} with the canvas in view${S?", idle-gated":""}`),Oi(Se))}let xa=()=>[...Tt,j,...T?[T.group]:[],...m.entryRoots()];function Go(a,s){let l=[he.group,B,ae,...xa()],f=l.map(D=>D.visible),S=P.getRenderTarget();he.group.visible=a==="site",B.visible=a==="colony",ae.visible=a==="space";for(let D of xa())D.visible=a==="space";P.setRenderTarget(Pi);try{return s()}finally{l.forEach((D,re)=>D.visible=f[re]),P.setRenderTarget(S),P.compile(Lr,y,R)}}function Nr(a){let s=[],l=Ko;Go(a,()=>{a==="colony"&&d.api.build(0,0);for(let f of a==="site"?[he.group]:a==="colony"?[B,...m.entryRoots()]:xa())f.traverse(S=>{s.push([S,S.visible,S.frustumCulled]),S.visible=!0,S.frustumCulled=!1});try{Ar(a==="site"),P.compile(Lr,y,R),P.shadowMap.needsUpdate=a!=="space",P.render(R,y)}finally{for(let[f,S,D]of s)f.visible=S,f.frustumCulled=D}}),l&&Ar(l==="site"),Fo=!0}async function Bi(){let a=P.render,s=new Map;P.render=l=>{let f=l.material,S=P.getRenderTarget(),D=f&&f.uuid+(S?"r":"s");f&&!s.has(D)&&s.set(D,{obj:l,m:f,rt:S})};try{E.warm({fx:w})}finally{P.render=a}await ja("post",[...s.values()],l=>{let f=P.getRenderTarget();try{l()}finally{P.setRenderTarget(f)}},l=>{let f=l.obj.material;l.obj.material=l.m,P.setRenderTarget(l.rt);try{return P.compile(l.obj,y)}finally{l.obj.material=f}},{info:l=>({o:null,m:l.m})})}let qa=(a,s)=>{let l=performance.now(),f=P.info.programs.length,S=no?jn(a):null;if(s(),le.warm(),no){console.log(`[film warm] ${a}: ${(performance.now()-l).toFixed(0)} ms, +${P.info.programs.length-f} programs`);for(let D of P.info.programs.slice(f)){let re=Br(D);console.log(`[film warm] ${a} new  ${D.name||"-"} (${re.type})  ${re.defs}  frag ${re.lines} lines ${re.loops} loops`)}}};async function Vi(){if(await ee,Jo){let a=[];Go("site",()=>a.push(pa(he.group))),Go("space",()=>{for(let s of xa())a.push(pa(s))}),await Promise.race([Promise.all(a),Un(1500)])}else if(await ja("site",kr([he.group]),a=>Go("site",a)),await ja("space",kr(xa()),a=>Go("space",a)),Xt)return;qa("throwaway site",()=>Nr("site")),Jo||await ga(),qa("throwaway space",()=>Nr("space")),!(!Jo&&(await ga(),await Bi(),await ga(),Xt))&&qa("post.warm",()=>E.warm({fx:w}))}let qn=!1;async function Xn(){if(Xt)return;let a=s=>Go("colony",()=>{d.api.build(0,0);let l=[];for(let f of[B,...m.entryRoots()])f.traverse(S=>{l.push([S,S.visible]),S.visible=!0});try{return s()}finally{for(let[f,S]of l)f.visible=S}});if(Jo){let s;a(()=>{s=Promise.all([pa(B),...m.entryRoots().map(pa)])}),await Promise.race([s,Un(1500)])}else await ja("colony",kr([B,...m.entryRoots()]),a,void 0,{idle:!0});await new Promise(s=>Io(s,Qo)),!Jo&&!Xt&&await Pr(),!Xt&&Ko!=="colony"&&qa("throwaway colony",()=>Nr("colony")),qn=!0}let Ni=Promise.all([m.ready,he.ready,ee]).then(()=>Vi()).then(()=>{bn=!0,Io(zi)}),Ro=null;function Kn(){g=Math.max(1,t.clientWidth),h=Math.max(1,t.clientHeight),P.setSize(g,h,!1),E.setSize(g,h),y.aspect=g/h,y.updateProjectionMatrix(),it=null,Uo&&(Uo=!1,y.clearViewOffset()),le.reset()}Ro=new ResizeObserver(()=>{Kn()}),Ro.observe(t),Ro.observe(r),kt&&Ro.observe(kt),document.fonts?.ready.then(()=>{it=null});let Ur=()=>{it=null};addEventListener("load",Ur);let Yn=new URLSearchParams(location.search),Qn=Yn.get("fps"),Zn=Qn==null?-1:Math.max(0,+Qn||0),Ir=Math.max(0,+Yn.get("idle")||0),Jn=new Float32Array(31),Rn=new Float32Array(31),Xa=0,Gr=0,Ui=0,Tr=0,Mo=0,_n=-1,Wr=0,jr=0;function Hn(a,s){a>0&&a<.1&&(Jn[Ui++%31]=a,++Tr>=30&&Tr%15===0&&(Rn.set(Jn),Mo=Rn.sort()[15]));let l=scrollY;l!==_n&&(_n=l,Wr=s);let f=Ir&&s-Wr>400?Ir:0,S=Zn>=0?Zn:Mo>0&&1/Mo>=110?1/(2*Mo):0;return f&&(!S||f<S)&&(S=f),S&&Mo>0?Math.max(1,Math.round(1/(Mo*S))):1}function En(a){if(!(!Oa||!bn||Xt)){a=Math.max(0,a||0);{let s=scrollY;s!==ue&&(ue=s,Ve=performance.now())}if(!Bo&&!sa){let s=performance.now(),l=Hn(a,s);if(Xa+=a,Gr++,++jr<l)return;jr=0,a=Xa,Xa=0,Gr=0,$||(la+=Math.min(a,1/15)),Ir&&s-Wr>400||le.frame(a*1e3)}else Xa=0,Gr=0,jr=0,$||(la+=Math.min(a,1/15)),le.frame(a*1e3/(Bo?2:1));me&&Ce(a),U.poll(),U.begin();try{Ci(Math.min(.05,a))}finally{U.end()}}}let qr=null,$n=a=>{if(ia=requestAnimationFrame($n),qr){qr();return}let s=Ba?(a-Ba)/1e3:1/60;Ba=a,En(s)};return{ready:Ni,canvas:Ae,renderer:P,post:E,scene:R,cam:y,aircraft:ze,flight:Xe,perf:le,get warmed(){return qn},get warmSlices(){return Vr},get shrouds(){return Nn},start(a=!1,s=null){Oa||(Oa=!0,hi=a,qr=s,sa=!0,Ba=0,a||(ia=requestAnimationFrame($n)))},stop(){Oa=!1,ia&&(cancelAnimationFrame(ia),ia=0)},step:En,resize:Kn,relayout:Ur,setOverlap(a){Bo=!!a},setSeam(a){fa=a&&a.length>=3?a:null},snap(){sa=!0},get pace(){return{hz:Mo?+(1/Mo).toFixed(1):0,every:Math.max(1,Tr<30?1:Hn(0,performance.now()))}},tune:_,look:dn,get freeze(){return $},set freeze(a){$=!!a},yOfClock(a){it||to();let s=Mt.k;return a<=-1?gt(s.yA,s.yE,Lt(a+2)):this.yOf(Math.min(a,Po))},setClock(a){la=a},yOf(a){it||to();let s=0,l=it.yEnd;for(let f=0;f<50;f++){let S=(s+l)/2;it.S(S)<a?s=S:l=S}return(s+l)/2},get state(){return{y:Wt,v:pr,t:la,s:ko,S:Ye,mode:Pt,beat:Pn(),colonyDone:d.done,programs:P.info.programs.length,layout:it&&{yEnd:it.yEnd,vh:it.vh},touch:Mr.on,yT:it?-St(r).top:0,dof:{k:Ta.k,maxblur:Ta.mb,focus:wo.focus},g:+ua.toFixed(4),gL:+lo.toFixed(4),over:+Oo.toFixed(4),edge:+po.k.toFixed(3),end:+ye(Ye,Yt).toFixed(4),overlap:Bo,seam:fa&&fa.map(a=>+a.toFixed(3)),perf:{level:le.level,ceil:le.ceil,p90:le.state.p90,gpu:le.state.gpu,capped:le.state.capped,steps:le.state.steps,pr:P.getPixelRatio(),post:E.getQuality(),shadow:z.shadow.mapSize.x,every:Va,keep:be},mars:{star:Ie.visible?+Oe.uI.value.toFixed(3):0,disc:m.mars.visible},site:ko<1?{hour:+te.hour.toFixed(2),g:+te.g.toFixed(3),dist:Math.round(te.dist),world:te.world,exp:+P.toneMappingExposure.toFixed(3)}:null}},dispose(){Xt=!0,this.stop(),Ro&&Ro.disconnect(),removeEventListener("mousemove",Mn),Ua.removeEventListener?.("change",yn),removeEventListener("load",Ur);for(let a of On)removeEventListener(a,Fn,{capture:!0});Bn();for(let a of["Ls","Rs"])Zt&&Zt[a]&&(Zt[a].style.transform="");ze.dispose(),R.traverse(a=>{a.geometry&&a.geometry.dispose()}),U.dispose(),P.dispose(),Ae.remove()}}}export{eu as createFilm};
