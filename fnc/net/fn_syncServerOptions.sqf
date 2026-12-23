// Sync options
private _clientId = param [0, -1, [0]];
{
	// Skip values that should be player specific
	if (!(_x in RSTF_PRIVATE_PROFILE_VALUES)) then {
		if (_clientId == -1) then {
			publicVariable _x;
		} else {
			_clientId publicVariableClient _x;
		};
	};
} foreach RSTF_PROFILE_VALUES;
