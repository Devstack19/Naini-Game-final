package in.lakerun;
import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import java.io.*;
public final class Main extends Activity {
 private WebView web;
 private long began;
 private static boolean again; // the page was lost and is starting over, so the film is not shown twice
 private void immersive(){
  getWindow().getDecorView().setSystemUiVisibility(5894);
 }
 public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)immersive();}
 public void onCreate(Bundle b){
  super.onCreate(b);immersive();began=android.os.SystemClock.elapsedRealtime();
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  web=new WebView(this);web.setBackgroundColor(0xff102725);
  web.setOverScrollMode(View.OVER_SCROLL_NEVER);
  WebSettings s=web.getSettings();
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setMediaPlaybackRequiresUserGesture(false); // the film at the start has sound
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  web.setWebViewClient(new WebViewClient(){
   // Android may stop the page to free memory. Start again from the autosave, unless it fails right away.
   public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){
    android.util.Log.e("NainiRun","page stopped, crashed "+d.didCrash());
    if(v.getParent()!=null)((ViewGroup)v.getParent()).removeView(v);
    v.destroy();web=null;
    if(android.os.SystemClock.elapsedRealtime()-began>45000){again=true;recreate();}else finish();
    return true;
   }
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    String p=r.getUrl().getPath();
    if("game.local".equals(r.getUrl().getHost()) && p!=null && p.matches("/[a-zA-Z0-9_.-]+")){
     String mime=p.endsWith(".js")?"application/javascript":p.endsWith(".html")?"text/html":p.endsWith(".png")?"image/png":p.endsWith(".jpg")?"image/jpeg":p.endsWith(".webp")?"image/webp":p.endsWith(".json")?"application/json":p.endsWith(".mp4")?"video/mp4":"application/octet-stream";
     try{return new WebResourceResponse(mime,null,getAssets().open(p.substring(1)));}catch(IOException e){android.util.Log.e("NainiRun",p);}
    }
    return new WebResourceResponse("text/plain","UTF-8",null);
   }
  });
  web.setWebChromeClient(new WebChromeClient(){
   // No grey play sign while the film is being opened.
   public android.graphics.Bitmap getDefaultVideoPoster(){return android.graphics.Bitmap.createBitmap(1,1,android.graphics.Bitmap.Config.ARGB_8888);}
   public boolean onConsoleMessage(ConsoleMessage m){android.util.Log.i("NainiRun",m.message()+" L"+m.lineNumber());return true;}
  });
  setContentView(web);web.loadUrl("https://game.local/index.html"+(again?"#again":""));again=false;
 }
 public void onBackPressed(){if(web!=null)web.evaluateJavascript("window.pauseGame?.()",null);}
 protected void onPause(){if(web!=null){web.evaluateJavascript("window.pauseGame?.(true)",null);web.onPause();}super.onPause();}
 protected void onResume(){super.onResume();if(web!=null)web.onResume();immersive();}
 protected void onDestroy(){if(web!=null)web.destroy();super.onDestroy();}
}

