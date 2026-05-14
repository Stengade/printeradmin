package main.plugin.api;

import ecmascript.EcmaArgument;
import ecmascript.EcmaException;
import ecmascript.EcmaFunction;
import ecmascript.EcmaObject;
import ecmascript.EcmaScript;
import main.Main;

public class ScriptSystem {

	public static EcmaObject make(EcmaScript script) throws EcmaException {
		EcmaObject obj = script.createObject();
		
		EcmaObject o = script.createObject();
		o.Call = new EcmaFunction() {
			@Override
			protected Object callable(EcmaObject obj, EcmaArgument arg) throws EcmaException {
				return Main.argument.debug;
			}
		};
		obj.Put("inDebugMode", o);
		
		script.put("System", obj);
		return obj;
	}

}
