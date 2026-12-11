'use strict';
(() => {
  const W = 360, H = 640;
  const C = { bg: 0x07141d, grid: 0x10232e, teal: 0x63ffe1, gold: 0xffd77b, pink: 0xff6689, text: '#e5f6fa', muted: '#8faab9' };
  const bounds = { left: 23, right: 337, top: 100, bottom: 583 };
  const radius = 9, dashLength = 108;
  class Harbor extends Phaser.Scene {
    constructor() { super('Harbor'); }
    create() {
      this.g = this.add.graphics();
      this.fx = this.add.graphics();
      this.add.text(22, 18, 'PULSE HARBOR', {fontFamily:'sans-serif', fontSize:'21px', fontStyle:'bold', color:C.text, letterSpacing:2});
      this.hud = this.add.text(23, 52, '', {fontFamily:'sans-serif',fontSize:'14px',color:C.text});
      this.life = this.add.text(337, 52, '', {fontFamily:'sans-serif',fontSize:'14px',color:'#ff91aa'}).setOrigin(1,0);
      this.status = this.add.text(180, 605, '', {fontFamily:'sans-serif',fontSize:'12px',color:C.muted,align:'center',lineSpacing:4}).setOrigin(.5,0);
      this.notice = this.add.text(180, 83, '', {fontFamily:'sans-serif',fontSize:'11px',color:'#ffd77b'}).setOrigin(.5,0);
      this.exitLabel = this.add.text(282, 105, 'EXIT', {fontFamily:'sans-serif',fontSize:'10px',color:C.muted}).setOrigin(.5,0);
      this.overlay = this.add.container(0,0).setDepth(10).setVisible(false);
      const shade = this.add.rectangle(180,320,360,640,0x020b11,.94);
      this.endTitle = this.add.text(180,253,'',{fontFamily:'sans-serif',fontSize:'29px',fontStyle:'bold',color:C.text}).setOrigin(.5);
      this.endText = this.add.text(180,307,'',{fontFamily:'sans-serif',fontSize:'14px',color:C.muted,align:'center',lineSpacing:8}).setOrigin(.5);
      const button = this.add.rectangle(180,382,194,48,C.teal).setInteractive({useHandCursor:true});
      const buttonLabel = this.add.text(180,382,'RETRY',{fontFamily:'sans-serif',fontSize:'15px',fontStyle:'bold',color:'#07141d'}).setOrigin(.5);
      this.overlay.add([shade,this.endTitle,this.endText,button,buttonLabel]);
      button.on('pointerdown', (pointer, x, y, event) => { event.stopPropagation(); this.resetRound(); });
      this.input.on('pointerdown', p => {
        if (this.mode !== 'play' || this.dash || p.y < 98 || p.y > 593) return;
        this.aim = { x: 0, y: -1, started: this.time.now, pointerId:p.id };
        this.updateAim(p);
      });
      this.input.on('pointermove', p => { if(this.aim && p.id === this.aim.pointerId) this.updateAim(p); });
      this.input.on('pointerup', p => this.release(p));
      this.input.on('pointerupoutside', p => this.release(p));
      // A lost browser focus cancels an uncommitted gesture rather than firing it.
      this.game.events.on(Phaser.Core.Events.BLUR, () => { this.aim = null; });
      this.input.keyboard.on('keydown-R', () => { if(this.mode !== 'play') this.resetRound(); });
      this.resetRound();
    }
    resetRound() {
      this.mode = 'play'; this.health = 3; this.collected = 0;
      this.player = {x:180,y:550}; this.aim = null; this.dash = null;
      this.invulnerableUntil = 0; this.hitUntil = 0; this.roundStart = this.time.now;
      this.noticeUntil = 0; this.particles = []; this.trail = [];
      this.walls = [ {x:83,y:419,w:146,h:7}, {x:132,y:278,w:146,h:7}, {x:61,y:165,w:7,h:85} ];
      this.sparks = [{x:52,y:497},{x:294,y:479},{x:294,y:340},{x:74,y:322},{x:175,y:140}].map(s=>({...s,alive:true}));
      this.sentries = [{x:50,y:374,r:12},{x:233,y:185,r:12}];
      this.overlay.setVisible(false); this.notice.setText('');
      this.status.setText('HOLD ahead · DRAG to aim · RELEASE to dash\nCollect 5 sparks. Walls stop your dash.');
      this.refreshHUD();
    }
    refreshHUD() {
      this.hud.setText(`SPARKS  ${this.collected} / 5`);
      this.life.setText('♥ '.repeat(this.health).trim());
      this.exitLabel.setText(this.collected === 5 ? 'EXIT OPEN' : 'EXIT');
      this.exitLabel.setColor(this.collected === 5 ? '#63ffe1' : C.muted);
    }
    updateAim(pointer) {
      const dx = pointer.x-this.player.x, dy=pointer.y-this.player.y;
      const len = Math.hypot(dx,dy);
      if(len > 5) { this.aim.x=dx/len; this.aim.y=dy/len; }
    }
    release(pointer) {
      if(!this.aim || pointer.id !== this.aim.pointerId || this.mode !== 'play') return;
      this.updateAim(pointer);
      const a=this.aim;
      this.dash={x:a.x,y:a.y,remaining:dashLength}; this.aim=null;
      this.burst(this.player.x,this.player.y,C.teal,5);
    }
    blocked(x,y) {
      if(x-radius<bounds.left || x+radius>bounds.right || y-radius<bounds.top || y+radius>bounds.bottom) return true;
      return this.walls.some(w => {
        const qx=Phaser.Math.Clamp(x,w.x,w.x+w.w), qy=Phaser.Math.Clamp(y,w.y,w.y+w.h);
        return (x-qx)**2+(y-qy)**2 < radius*radius;
      });
    }
    prediction(a) {
      let x=this.player.x,y=this.player.y;
      for(let d=0;d<dashLength;d+=2) {
        const nx=x+a.x*2,ny=y+a.y*2;
        if(this.blocked(nx,ny)) break;
        x=nx; y=ny;
      }
      return {x,y};
    }
    burst(x,y,color,count=10) {
      for(let i=0;i<count;i++) {
        const a=i/count*Math.PI*2;
        this.particles.push({x,y,vx:Math.cos(a)*70,vy:Math.sin(a)*70,life:.4,color});
      }
    }
    checkInteractions(now) {
      for(const s of this.sparks) {
        if(s.alive && Math.hypot(this.player.x-s.x,this.player.y-s.y)<radius+10) {
          s.alive=false;this.collected++;this.burst(s.x,s.y,C.gold,12);this.refreshHUD();
          this.notice.setText(this.collected===5?'HARBOR CHARGED · EXIT OPEN':`SPARK ${this.collected} / 5`);
          this.noticeUntil=now+1200;
        }
      }
      if(now >= this.invulnerableUntil) {
        for(const s of this.sentries) {
          if(Math.hypot(this.player.x-s.x,this.player.y-s.y)<radius+s.r) {
            this.health--;this.invulnerableUntil=now+1400;this.hitUntil=now+230;this.dash=null;
            this.burst(this.player.x,this.player.y,C.pink,14);this.cameras.main.shake(100,.007);this.refreshHUD();
            this.notice.setText('HIT · '+this.health+' HEALTH LEFT');this.noticeUntil=now+1100;
            if(this.health<=0) this.endRound(false);
            break;
          }
        }
      }
      if(this.mode==='play' && this.collected===5 && Math.hypot(this.player.x-282,this.player.y-132)<24) this.endRound(true);
    }
    endRound(won) {
      this.mode=won?'won':'lost';this.aim=null;this.dash=null;
      this.endTitle.setText(won?'HARBOR ALIGHT':'SIGNAL LOST');
      this.endTitle.setColor(won?'#63ffe1':'#ff91aa');
      this.endText.setText(won?'All five sparks delivered.\nYou found a way through.':`${this.collected} of 5 sparks collected.\nWatch the sentries, then dash.`);
      this.overlay.setVisible(true);
    }
    update(now,delta) {
      if(!this.player) return;
      const dt=Math.min(delta,40)/1000;
      if(this.mode==='play') {
        const t=(now-this.roundStart)/1000;
        this.sentries[0].x=180+128*Math.sin(t*.92);
        this.sentries[1].y=213+72*Math.sin(t*1.12+.4);
        if(this.dash) {
          let travel=Math.min(this.dash.remaining,640*dt);
          // Small swept steps prevent tunneling through seven-pixel walls.
          while(travel>0 && this.dash && this.mode==='play') {
            const step=Math.min(2,travel),d=this.dash;
            const nx=this.player.x+d.x*step,ny=this.player.y+d.y*step;
            if(this.blocked(nx,ny)) { this.burst(this.player.x,this.player.y,0x7696a5,5);this.dash=null;break; }
            this.player.x=nx;this.player.y=ny;d.remaining-=step;travel-=step;
            this.checkInteractions(now);
            if(d.remaining<=.001) this.dash=null;
          }
          this.trail.push({x:this.player.x,y:this.player.y,life:.18});
        }
        this.checkInteractions(now);
        if(now>this.noticeUntil) this.notice.setText('');
        this.status.setText(this.aim ? (now-this.aim.started >= 150 ? 'CHARGED · RELEASE TO DASH\nThe line shows where your dash will stop.' : 'AIMING · DRAG TO ADJUST\nRelease to dash toward your finger.') : this.dash ? 'DASHING\nWatch the pink sentries.' : 'HOLD ahead · DRAG to aim · RELEASE to dash\nCollect 5 sparks. Walls stop your dash.');
      }
      for(const p of this.particles) {p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
      this.particles=this.particles.filter(p=>p.life>0);
      for(const p of this.trail) p.life-=dt;
      this.trail=this.trail.filter(p=>p.life>0);
      this.draw(now);
    }
    draw(now) {
      const g=this.g;g.clear();g.fillStyle(C.bg);g.fillRect(0,0,W,H);
      g.lineStyle(1,C.grid,.8);
      for(let x=24;x<340;x+=26) g.lineBetween(x,100,x,583);
      for(let y=103;y<584;y+=26) g.lineBetween(23,y,337,y);
      g.lineStyle(1,0x2a4554);g.strokeRoundedRect(23,100,314,483,8);
      // The exit stays visible from the first frame.
      const open=this.collected===5;
      g.fillStyle(open?0x16483e:0x172b36);g.fillRoundedRect(263,115,38,34,6);
      g.lineStyle(2,open?C.teal:0x46616e);g.strokeRoundedRect(263,115,38,34,6);
      if(open) {g.lineStyle(2,C.teal);g.lineBetween(274,132,290,132);g.lineBetween(285,127,290,132);g.lineBetween(285,137,290,132);}
      else {g.fillStyle(0x667d88);g.fillRect(277,130,10,8);g.lineStyle(2,0x667d88);g.strokeCircle(282,128,4);}
      for(const w of this.walls) {g.fillStyle(0x7694a4);g.fillRoundedRect(w.x,w.y,w.w,w.h,2);}
      // Faint tracks explain each sentry's motion.
      g.lineStyle(1,C.pink,.15);g.lineBetween(52,374,308,374);g.lineBetween(233,141,233,285);
      for(const s of this.sparks) if(s.alive) {
        const pulse=1+Math.sin(now*.005+s.x)*.12;
        g.fillStyle(C.gold,.08);g.fillCircle(s.x,s.y,17*pulse);
        g.fillStyle(C.gold);g.fillPoints([{x:s.x,y:s.y-7*pulse},{x:s.x+5*pulse,y:s.y},{x:s.x,y:s.y+7*pulse},{x:s.x-5*pulse,y:s.y}],true);
      }
      for(const s of this.sentries) {
        g.fillStyle(C.pink,.09);g.fillCircle(s.x,s.y,18);
        g.lineStyle(2,C.pink);g.strokeCircle(s.x,s.y,s.r);
        g.fillStyle(C.pink);g.fillCircle(s.x,s.y,4);
      }
      for(const p of this.trail) {g.fillStyle(C.teal,p.life*.6);g.fillCircle(p.x,p.y,8);}
      if(this.aim && this.mode==='play') {
        const end=this.prediction(this.aim),charged=now-this.aim.started>=150;
        g.lineStyle(2,C.teal,charged?.8:.35);g.lineBetween(this.player.x,this.player.y,end.x,end.y);
        g.strokeCircle(end.x,end.y,7);g.fillStyle(C.teal,.08);g.fillCircle(this.player.x,this.player.y,19);
        g.lineStyle(2,C.teal,charged?1:.4);g.strokeCircle(this.player.x,this.player.y,15+(charged?Math.sin(now*.01)*1.5:0));
      }
      const blink=now<this.invulnerableUntil && Math.floor(now/85)%2===0;
      g.fillStyle(now<this.hitUntil?C.pink:C.teal,blink?.35:1);g.fillCircle(this.player.x,this.player.y,radius);
      g.fillStyle(C.bg);g.fillCircle(this.player.x,this.player.y,3);
      const f=this.fx;f.clear();
      for(const p of this.particles) {f.fillStyle(p.color,p.life/.4);f.fillCircle(p.x,p.y,2);}
    }
  }
  new Phaser.Game({type:Phaser.AUTO,parent:'game',width:W,height:H,backgroundColor:C.bg,
    scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
    input:{activePointers:2},render:{antialias:true},scene:Harbor});
})();
