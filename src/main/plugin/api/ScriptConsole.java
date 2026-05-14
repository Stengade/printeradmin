package main.plugin.api;

import ecmascript.EcmaArgument;
import ecmascript.EcmaException;
import ecmascript.EcmaFunction;
import ecmascript.EcmaObject;
import ecmascript.EcmaScript;
import ecmascript.EcmaValue;
import main.Main;

public class ScriptConsole {

	public static void set(EcmaScript script) throws EcmaException {
		EcmaObject obj = script.createObject();
		
		EcmaObject log = script.createObject();
		log.Call = new EcmaFunction() {
			@Override
			protected Object callable(EcmaObject obj, EcmaArgument arg) throws EcmaException {
				StringBuilder builder = new StringBuilder();
				if(Main.argument.debug)
					builder.append(script.getPath()).append("(").append(script.getLine()).append("): ");
				builder.append(EcmaValue.toString(arg.get(0)));
				System.out.println(builder.toString());
				return null;
			}
		};
		
		obj.Put("log", log);
		
		script.put("console", obj);
	}

}
