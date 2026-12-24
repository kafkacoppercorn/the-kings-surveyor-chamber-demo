"""Play the finished edits at 1×. Save timed samples from the displayed frames."""
from capture import browser
import base64,sys
with browser(1280) as p:
    p.goto(p.url+'docs/gallery.html')
    for name in sys.argv[1:] or ['motion','gameplay']:
        p.evaluate('''async name=>{
          const video=document.createElement('video')
          window.v=video
          document.body.replaceChildren(video)
          video.style.width="100%"
          video.muted=true
          video.playsInline=true
          video.playbackRate=1
          video.src=name+'.mp4'
          let next=.4
          const canvas=document.createElement("canvas")
          canvas.width=name==='motion'?640:320
          canvas.height=180
          const ctx=canvas.getContext("2d")
          window.samples=[]
          const frame=(now,m)=>{
            if(m.mediaTime>=next){
              ctx.drawImage(video,0,0,canvas.width,canvas.height)
              samples.push(canvas.toDataURL('image/jpeg',.95).split(',')[1])
              next+=1
            }
            if(!video.ended)video.requestVideoFrameCallback(frame)
          }
          window.started=performance.now()
          video.requestVideoFrameCallback(frame)
          await video.play()
        }''',name)
        p.wait_for_function('v.ended || v.error',timeout=65000)
        data=p.evaluate('''()=>{
            const q=v.getVideoPlaybackQuality()
            return {rate:v.playbackRate,seconds:v.currentTime,elapsed:(performance.now()-started)/1000,
              frames:q.totalVideoFrames,dropped:q.droppedVideoFrames,samples:samples.length,ended:v.ended}
        }''')
        print(name,data,flush=True)
        assert data['ended'] and data['rate']==1 and data['samples']>=int(data['seconds'])
        from PIL import Image
        import io
        frames=[Image.open(io.BytesIO(base64.b64decode(b))) for b in p.evaluate('samples')]
        cols,rows=(1,7) if name=='motion' else (4,7)
        for i in range(0,len(frames),cols*rows):
            w,h=frames[0].size
            sheet=Image.new('RGB',(cols*w,rows*h))
            for j,f in enumerate(frames[i:i+cols*rows]):
                sheet.paste(f,((j%cols)*w,(j//cols)*h))
            sheet.save('.work/'+name+'-timed-'+str(i)+'.jpg',quality=96)
