Array.prototype.push = new Function("elm", "this[this.length] = elm;");

var html = Array();
html.push("<!DOCTYPE html>");
html.push("<html>");
html.push("  <head>");
html.push("    <title></title>");
html.push("    <link rel=\"stylesheet\" href=\"css/main.css\">");
html.push("    <script src='js/main.js'></script>");
printer = printerlist();
if(printer.length > 0){
	html.push("    <script>");
	for(i=0;i<printer.length;i++){
		html.push("      PrinterList.push({machine_type : \""+printer[i].machine_type+"\", firmware : \""+printer[i].firmware+"\", uuid : \""+printer[i].uuid+"\", isPrinting : "+printer[i].isPrinting+"});");
	}
	html.push("    </script>");
}

html.push("  </head>");	
html.push("  <body>");
html.push("    <div id='top'>");
html.push("      <div class='text'>");
html.push("        Your 3D printer admin");
html.push("      </div>");
html.push("    </div>");
html.push("    <div id='body'>");
html.push("      <div id='init'>");
html.push("        <div class='image'>");
html.push("        </div>");
html.push("        <div class='text'>");
html.push("          Loading. Please wait");
html.push("        </div>");
html.push("      </div>");
html.push("    </div>");
html.push("  </body>");
html.push("</html>");
send(html.join("\n"));