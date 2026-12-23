disableSerialization;

private _config = missionConfigFile >> "RSTF_RscDialogBattleSelection";
private _display = findDisplay getNumber(_config >> "idd");
if (isNull _display) exitWith {};

private _ctrlTimeout = _display displayCtrl getNumber(_config >> "controls" >> "timeout" >> "idc");
_ctrlTimeout ctrlSetText str(0 max RSTF_VOTES_TIMEOUT);

if (RSTF_VOTES_TIMEOUT <= 0) then {
	_display closeDisplay 0;
};
