const fs = require("fs");
const readline = require("readline");
const cheerio = require("cheerio");

async function main()
{
    //saved html page of Cardkingdom cart
    let input = "";
    try
    { input = fs.readFileSync("./Card Kingdom - Magic_ the Gathering, MTG, Magic Cards, Singles, EDH, Decks and Supplies.html", 'utf8'); }
    catch
    {
        try
        { input = fs.readFileSync("input.html", 'utf8'); }
        catch(error)
        { return console.log("Please provide your Cardkingdom cart as an html file inside this folder (Ctrl + S inside your web browser or right click + Save As)"); }
    }


    //get price threshold as console input
    let threshold = null;
    
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    
    await new Promise((resolve) => {
        let questionLoop = (conInput) => {
            threshold = parseFloat(conInput);
            if(!!threshold || threshold === 0)
                resolve();
            else
                rl.question("Please enter your price threshold: $", questionLoop);
        }
        rl.question("Please enter your price threshold: $", questionLoop);
    });
    rl.close();


    //parse input from text into DOM parser for selecting elements
    const $ = cheerio.load(input);


    //iterate over each cart item
    let over = "";
    let under = "";

    const cart = $('div[class="row cart-item-wrapper"]');
    cart.each((i, e) => {
        const $$ = cheerio.load(e);

        //get name
        let name = $$('div[class="col-xs-9 item-content-title"] > a > span[class="title"]').text();
        //remove any text surrounded in parentheses at the end like "(Showcase)" or "(Promo Pack)"
        let parInd = name.indexOf('(');
        name = name.substring(0, parInd == -1 ? undefined : parInd).trim();

        //skip if name is empty
        if(name.length == 0)
            return;

        //get price per card
        const priceEachStr = $$('div[class="col-xs-3 text-right item-price-wrapper"] > small').text().trim();
        //get float from "($0.00 /ea)"
        const priceEach = parseFloat(priceEachStr.substring(2, priceEachStr.indexOf('/') - 1));

        //get number in cart
        const numCards = parseInt($$('a[data-bs-toggle="dropdown"]').text().trim());
        
        //write to over or under depending on price compared to threshold
        const entryStr = numCards + " " + name + "\n";
        let isOver = priceEach >= threshold;
        if(isOver)
            over += entryStr;
        else
            under += entryStr;

        console.log(name + ": $" + priceEach + " x " + numCards + " - " + (isOver ? "Over" : "Under"));
    });

    fs.writeFileSync("Output/over.txt", over);
    fs.writeFileSync("Output/under.txt", under);
}
main();