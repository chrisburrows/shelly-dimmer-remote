/**
 * @copyright Chris Burrows
 * @license   GNU Affero General Public License (https://www.gnu.org/licenses/agpl-3.0.de.html)
 * @authors   Chris Burrows
 *
 * Simple script that checks periodically to check the remote dimmer script
 * is Running and will restart it if it has crashed.

 * NB: this requires the two-button-remote script to be installed first so
 * it becomes script id == 1
 */

let script_id = 1;
let interval_ms = 10000; // 10 seconds

print ("Restart Remote Started");

Timer.set(interval_ms /* ms */,
    true /* repeating */,
    function () {
        let script = Shelly.getComponentStatus("Script", script_id)["running"];
        // print (script);
        if (script == false) {
            print ("Monitored script has stopped - restarting");
            Shelly.call("Script.Start", { "id": 1 });
        }
    });
