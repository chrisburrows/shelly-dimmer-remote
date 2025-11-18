/**
 * @copyright chris burrows
 * @license   GNU Affero General Public License (https://www.gnu.org/licenses/agpl-3.0.de.html)
 * @authors   https://github.com/shelly-tools/shelly-script-examples/graphs/contributors
 *
 * This script is derived from the one published by the Shelly tools contributors.
 *
 * This script is intended to remote control a Shelly Dimmer / Dimmer2 and emulates the locally conencted buttons
 * it assumes dimmer2 is setup to use two button control. 
 * Developed using an i4 as the remote mapping buttons 1 & 2 to dim up / down on 1 remote dimmer2, and buttons
 * 3 & 4 to dim up / down on a second dimmer2.
 *
 * short_press up or down = on/off toggle, 
 * double_press up  = on with 100% brightness, 
 * double_press down  = on with minimum brightness, 
 * long_press up = dim up
 * long_press down = dim down
 */

print("Remote Dimmer Script Running");

let user_pass = btoa("admin:password");
  
// Array of dimmers to be controlled
let dimmer = [
    ['192.168.200.48', 'up'],   // dimmer controlled with button 0 
    ['192.168.200.48', 'down'], // dimmer controlled with button 1 
    ['192.168.200.47', 'up'],   // dimmer controlled with button 2 
    ['192.168.200.47', 'down']  // dimmer controlled with button 3 
];

let dimming = [
    false,
    false,
    false,
    false
]

let brightness = [
    100,
    10,
    100,
    10
]

// CONFIG END 

function get_min_brightness(idx) {
    let url = 'http://' + dimmer[idx][0] + '/settings'
    let header = {
        method: "GET",
        url: url,
        headers: {},
        timeout: 20,
      };
      header.headers.Authorization = "Basic " + user_pass;
      
      Shelly.call("HTTP.Request", header, function (result, error_code, error_message) {
          if (error_code === 0) {
              json = JSON.parse(result.body);
              brightness[idx] = json['min_brightness']
              print("Min Brightness for dimmer at " + dimmer[idx][0] + " is " + brightness[idx]);
          } else {
              print("Error code: " + error_code);
              print("Errormessage: " + error_message)
          }
      }, null);

}

function get_dimmers_min_brightness() {
    for (let idx=0; idx < dimmer.length; idx++) {
        if (dimmer[idx][1] === 'down') {
            get_min_brightness(idx)
        }
    }
}

function remote_control(ip, action) {
    let url = 'http://' + ip + '/light/0?' + action
    let header = {
        method: "GET",
        url: url,
        headers: {},
        timeout: 20,
      };
      header.headers.Authorization = "Basic " + user_pass;
      print(url);
      
      Shelly.call("HTTP.Request", header, function (result, error_code, error_message) {
          if (error_code === 0) {
              print("Success: " + result);
              print(result.body);
          } else {
              print("Error code: " + error_code);
              print("Errormessage: " + error_message)
          }
      }, null);
}

// add an evenHandler for button type input and various push events
Shelly.addEventHandler(
    function (event) {
        if (typeof event.info.event !== 'undefined') {
            let i = event.info.id;

            if (typeof dimmer[i][0] !== 'undefined') {
                print(event.info.event);
                if (event.info.event === 'single_push') {
                    //print("single_push");
                    remote_control(dimmer[i][0], "turn=toggle");
                } else if (event.info.event === 'double_push') {
                    //print("double_push");
                    remote_control(dimmer[i][0], "turn=on&brightness=" + brightness[i]);
                } else if (event.info.event === 'long_push') {
                    //print("long_push");
                    dimming[i] = true
                    remote_control(dimmer[i][0], "dim=" + dimmer[i][1] + "&step=100");
                } else if (event.info.event === 'btn_up' && dimming[i]) {
                    //print("btn_up");
                    dimming[i] = false
                    remote_control(dimmer[i][0], "dim=stop");
                }
                
                return true;
            } else {
                return true;
            }
        } else {
            return true;
        }
    },
);

get_dimmers_min_brightness();


