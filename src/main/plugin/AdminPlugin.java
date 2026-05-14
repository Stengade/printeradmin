package main.plugin;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileReader;
import java.io.IOException;
import java.nio.file.Files;
import java.util.ArrayList;

import ecmascript.EcmaException;
import ecmascript.EcmaObject;
import ecmascript.EcmaScript;
import main.Debug;
import main.plugin.api.ScriptConsole;
import main.plugin.api.ScriptSystem;

public class AdminPlugin {
	private static ArrayList<PluginHandler> scripts = new ArrayList<PluginHandler>();
	
	public static void init() {
		File file = new File("data/plugins/");
		if(!file.exists())return;//no plugin exists
		for(File current : file.listFiles()) {
			if(current.isDirectory())initPlugin(current);
		}
	}

	private static void initPlugin(File current) {
		File file = new File(current, "main.js");
		if(!file.exists())return;
		EcmaScript script = new EcmaScript();
		try(FileReader reader = new FileReader(file)){
			EcmaObject system = ScriptSystem.make(script);
			ScriptConsole.set(script);
			script.parse(reader, current.getName()+"/main.js");
			scripts.add(new PluginHandler(script, system));
		} catch (IOException e) {
			e.printStackTrace();
		} catch (EcmaException e) {
			PluginHandler.handleException(script, e);
		}
	}
	
	public static void trigger_system(String name) {
		trigger_system(name, new Object[0]);
	}
	
	public static void trigger_system(String name, Object[] args) {
		for(PluginHandler handler : scripts) {
			Object o = handler.system.Get(name);
			if(o instanceof EcmaObject obj && obj.Call != null) {
				try {
					obj.Call.call(obj, args);
				} catch (EcmaException e) {
					PluginHandler.handleException(handler.script, e);
				}
			}
		}
	}
}
