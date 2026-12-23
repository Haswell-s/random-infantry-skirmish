_this spawn {
	private _status = param [0];

	switch (_status) do {
		case "started": {
			if (missionNamespace getVariable ["RSTF_CLIENT_BATTLE_STARTED", false]) exitWith {};
			RSTF_CLIENT_BATTLE_STARTED = true;
			RSTF_STARTED = true;

			call RSTF_fnc_initializeMode;
			call RSTF_fnc_onStarted;

			waitUntil {
				sleep 0.1;
				!RSTF_INTRO_PLAYING
			};
			if (RSTF_BACKUP_PLAYER == player) then {
				RSTF_DEATH_POSITION = RSTF_POINT;
				RSTF_DEATH_GROUP = grpNull;
				RSTF_CURRENT_SIDE_INDEX call RSTF_fnc_spawnPlayer;
			};
		};

		case "config": {
			if (RSTF_STARTED) exitWith {};
			if (call BIS_fnc_admin > 0) then {
				0 spawn RSTF_fnc_showModeSelector;
			} else {
				0 spawn RSTF_fnc_showWaiting;
			};
		};

		case "vote": {
			// TODO: Show voting UI
		};
	};
};

