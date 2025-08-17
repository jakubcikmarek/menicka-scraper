import * as cheerio from "cheerio";
import { format } from "date-fns";

export enum FoodType {
    SOUP = "food",
    FOOD = "soup",
}

export type lunchmenuItem = {
    name: string;
    price: number;
    type: FoodType;
};
export async function scrapeMenicka(url: string) {
  console.log(url);
    const a = new Date();
    const todayDate = new Date(a);
    todayDate.setDate(a.getDate() + 1);
    const formattedDate = format(todayDate, "d.M.yyyy");

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Failed to fetch the URL: ${url}`);
        }

        const arrayBuffer = await response.arrayBuffer();

        const decoder = new TextDecoder("windows-1250"); // Try windows-1250 encoding
        const html = decoder.decode(new Uint8Array(arrayBuffer));

        const $ = cheerio.load(html);

        const menicka = $(".menicka");

        const filteredMenicka = menicka.filter((i, el) => {
            const nadpisText = $(el).find(".nadpis").text().trim();
            return nadpisText.includes(formattedDate);
        });

        if (filteredMenicka.length === 0) {
            return;
        }

        const todaysMenu = $(filteredMenicka[0]).find("li");

        const parsedMenu: lunchmenuItem[] = todaysMenu
            .map((i, el) => {
                const name = $(el).find(".polozka").find("em").remove().end().text().trim();
                const priceText = $(el).find(".cena").text().trim();
                const price = parseFloat(priceText.replace("Kč", "").trim()) || 0;
                const type = $(el).hasClass("polevka") ? FoodType.SOUP : FoodType.FOOD;
                if (name.length === 0) {
                    return;
                }
                return {
                    name,
                    price,
                    type,
                };
            })
            .get();
        return parsedMenu;
    } catch (error) {
        console.error("Error scraping the website:", error);
    }
}
