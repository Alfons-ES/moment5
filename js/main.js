// Denna fil ska innehålla din lösning till uppgiften (moment 5).

"use strict";

/* Här under börjar du skriva din JavaScript-kod */

/*
mainnavlist - "unordered list" för själva huvudmenyn i vänsterkanten
playchannel - select-element för radio-kanaler
info - själva huvudfönstret - hit skrivs program-tablåer ut
playbutton - knapp för att starta uppspelning av radio-sändning (valfri funktionalitet)
numrows - antal-väljare för att kunna välja antal kanaler i huvudmenyn. Returnerar heltal från 1 till 200 (valfri funktionalitet)
radioplayer - tomt div-element längst ner, lämplig att använda för (valfri) radio-spelar (valfri funktionalitet) */

const numRowsInput = document.getElementById('numrows'); //plockar ner vad som skrivs i numrows
numRowsInput.addEventListener('change', fetchChannels); //när numrows ändras kör vi fetchChannels

const mainNavListEl = document.getElementById('mainnavlist'); //hämtar ner navlisten från html
mainNavListEl.addEventListener('click', fetchTable); //när någonting i mainnaven klickas på körs fetchtable.

const playChannelEl = document.getElementById('playchannel'); //drop-down listan med alla kanaler kommer hamna här
const playButtonEl = document.getElementById('playbutton'); //knappen bredvid
playButtonEl.addEventListener('click', play); //när någon klickar på den knappen så körs play()

const radioPlayerEl = document.getElementById('radioplayer'); //här kommer vi lägga ljudkontrollern

window.onload = init();  //när sidan laddas kör vi init

function init() {
    fetchChannels();
    fetchChannelPlay();
}


function fetchChannels() {

    fetch(`http://api.sr.se/api/v2/channels?format=json&size=${numRowsInput.value}`) //värdet på vad man sätter på numrows ändrar hur många kanaler vi ber om.
        .then(response => response.json())
        .then(data => {
            
            mainNavListEl.innerHTML = ""

            for (let i = 0; i < numRowsInput.value; i++) {
                mainNavListEl.innerHTML += `<li id='${data.channels[i].id}' style='background-color:#${data.channels[i].color}; color:white'> <img src='${data.channels[i].image}' width=20>  ${data.channels[i].name} </li>` //loopar så många gånger som man bett om i max antal, för varje iteration lägger vi ut ett li element med den kanal med motsvarande i värde
            }
        });

}

function fetchChannelPlay() {
    fetch(`http://api.sr.se/api/v2/channels?format=json&size=52`)
        .then(response => response.json())
        .then(data => {

            for (let i = 0; i < data.channels.length; i++) {
                playChannelEl.innerHTML += `<option value='${data.channels[i].id}'>${data.channels[i].name}</option>`;
            } //itererar igenom alla kanaler som finns, där varje kanals namn läggs och id:et (som sen kommer användas för att spela upp ljudet).

        });
        
}

function play() {

    radioPlayerEl.innerHTML = `
                <audio controls="" autoplay="">
                    <source src="http://sverigesradio.se/topsy/direkt/srapi/${playChannelEl.value}.mp3" type="audio/mpeg">
                </audio> 
            `;
} //ljuduppspelaren dyker upp när man klickat på knappen, och spelar upp den kanal med motsvarande id vi får från fetchChannelPlay funktionen

function fetchTable(event) {
    if (event.target.tagName === 'LI') { //säkerställer att det faktiskt va en kanal (li) användaren klickade på

        playChannelEl.value = event.target.id; //dropdown listan som vi spelar ljudet ifrån ändras till den kanalen vi klickade på i tablån.

        const infoEl = document.getElementById('info'); //tar ner infolådan från html

        fetch(`http://api.sr.se/api/v2/scheduledepisodes?channelid=${event.target.id}&format=json&size=500`) //kanalens tablå som vi klickar på fetchas - skickar att man vill ha 500 program, men det returnas bara så många det är fram till midnatt.
            .then(response => response.json())
            .then(data => {
                console.log(data)
                infoEl.innerHTML = "" //tömmer tablån
                
                for (let i = 0; i < data.schedule.length; i++) {

                    const startMs = parseInt(data.schedule[i].starttimeutc.slice(6, -2)); //
                    const startTime = new Date(startMs); //tar ut millisekundrar från datum formatet man får från apin. Slicen kapar bort /Date/ etc

                    const endMs = parseInt(data.schedule[i].endtimeutc.slice(6, -2));
                    const endTime = new Date(endMs);

                    const currentTime = Date.now(); //tar ut vad det är för tid nu

                    if (endTime > currentTime) { //om sluttiden är mer än tiden nu så visas det i tablån - alltså programmet som pågår just nu fram till midnatt.

                        infoEl.innerHTML += `
                        <div id="${data.schedule[i]}" style="background-image:url('${data.schedule[i].imageurltemplate}'); background-size: cover; background-repeat: no-repeat; background-position: center">
                        <div style="background-color:rgba(255, 255, 255, 0.7); padding-top: 10px;">
                        <h2>${data.schedule[i].title}</h2> 
                        <h4>${data.schedule[i].program.name}</h4>
                        <p>${startTime.getHours().toString().padStart(2, '0')}:${startTime.getMinutes().toString().padStart(2, '0')} - ${endTime.getHours().toString().padStart(2, '0')}:${endTime.getMinutes().toString().padStart(2, '0')}</p>
                        <p>${data.schedule[i].description}</p>
                        <br>
                        <hr>
                        </div>
                        </div>
                ` //varje iteration läggs det programmet ut som är nästa på tablån, i tidsenlighet med användarens tid till midnatt. Bild läggs också ut, dock har inte vissa program bild, fixa?

                    }
                }
            });
    }
}

