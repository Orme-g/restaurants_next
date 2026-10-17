import { prisma } from "@/core/db/prisma";

async function main() {
    // await prisma.cuisine.createMany({
    //     data: [
    //         {name: 'Итальянская', slug: 'italian'},
    //         {name: 'Японская', slug: 'japanese'},
    //         {name: 'Французская', slug: 'french'},
    //         {name: 'Русская', slug: 'russian'},
    //         {name: 'Китайская', slug: 'chinese'},
    //         {name: 'Авторская', slug: 'author'},
    //     ],
    //     skipDuplicates: true,
    // });
    // const restaurant = await prisma.restaurant.create({
    //     data: {
    //         slug: 'terrassa', 
    //         name: 'Терраса',
    //         shortDescription: 'Ресторан в центре Питера',
    //         description: 'Очень дорогой ресторан в центре Питера',
    //         address: 'Санкт-Петербург, улица Казанская 3а',
    //         averageBill: 7000,
    //         phone: '+79211239989',
    //         city: 'Санкт-Петербург',
    //         latitude: 59.943,
    //         longitude: 30.355,
    //     }
    // });
    // const cuisines = await prisma.cuisine.findMany({
    //     where: {
    //         slug: {
    //             in: ['italian', 'russian'],
    //         }
    //     }
    // });
    // await prisma.restaurantCuisine.createMany({
    //     data: cuisines.map((cuisine) => ({
    //         restaurantId: restaurant.id,
    //         cuisineId: cuisine.id,
    //     })),
    // });
}
main()
.finally(async () => {
    await prisma.$disconnect();
});