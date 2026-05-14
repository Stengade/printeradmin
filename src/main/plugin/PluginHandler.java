package main.plugin;

import ecmascript.EcmaException;
import ecmascript.EcmaObject;
import ecmascript.EcmaScript;

public class PluginHandler {
	public final EcmaScript script;
	public final EcmaObject system;
	
	public PluginHandler(EcmaScript script, EcmaObject system) {
		this.script = script;
		this.system = system;
	}

	public static void handleException(EcmaScript script, EcmaException e) {
		System.err.println("------ERROR-----");
		System.err.println("File: "+script.getPath());
		System.err.println("Line: "+script.getLine());
		System.err.println("Message: "+e.getMessage());
		System.err.println("---------------");
	}
}
