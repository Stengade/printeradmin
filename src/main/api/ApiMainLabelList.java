package main.api;

import main.web.LabelData;

public class ApiMainLabelList extends ApiOkay{
	public LabelData[] mainLabel;

	public ApiMainLabelList(LabelData[] array) {
		this.mainLabel = array;
	}
}
