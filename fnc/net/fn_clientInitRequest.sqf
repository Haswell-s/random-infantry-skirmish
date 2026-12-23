private _clientId = param [0, -1, [0]];
if (!isServer || _clientId <= 2 || _clientId != remoteExecutedOwner) exitWith {};

waitUntil {
	sleep 0.1;
	missionNamespace getVariable ["RSTF_SERVER_READY", false]
};

[_clientId] call RSTF_fnc_syncServerOptions;

// Send the snapshot only to the client that requested it.
{
	_clientId publicVariableClient _x;
} foreach [
	"RSTF_LOCATION",
	"RSTF_SPAWNS",
	"RSTF_DIRECTION",
	"RSTF_DISTANCE",
	"RSTF_POINT",
	"RSTF_SCORE",
	"RSTF_GROUPS",
	"RSTF_BUYABLE_VEHICLES",
	"RSTF_MODE_KOTH_ENABLED",
	"RSTF_MODE_PUSH_ENABLED",
	"RSTF_MODE_DEFEND_ENABLED",
	"RSTF_MONEY"
];

private _status = if (RSTF_STARTED) then { "started" } else { "config" };
[_status] remoteExec ["RSTF_fnc_clientInit", _clientId];
