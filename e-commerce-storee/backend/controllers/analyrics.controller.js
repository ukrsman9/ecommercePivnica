import User from "../models/user.model.js";
import Prodacts from "../models/product.model.js";
import Order from "../models/order.model.js";


export const getAnalyricsData = async ()  => {
    const totalUsers = await User.countDocuments();
    const totalProdacts = await Prodacts.countDocuments();

    // totalSales: count of orders
    const totalSales = await Order.countDocuments();

    // totalRevenue: sum of totalAmount across orders (fallback to 0)
    const revenueAgg = await Order.aggregate([
        {
            $group: {
                _id: null,
                totalRevenue: { $sum: "$totalAmount" }
            }
        }
    ]);
    const totalRevenue = (revenueAgg && revenueAgg[0] && revenueAgg[0].totalRevenue) ? revenueAgg[0].totalRevenue : 0;

    return {
        users: totalUsers,
        products: totalProdacts,
        totalSales : totalSales,
        totalRevenue : totalRevenue,
    };

}


export const getDailySales = async (startDate, endDate) => {
   try {
     const dailySalesData = await Order.aggregate([
        {
            $match: {
                createdAt: {
                     $gte: startDate,
                      $lte: endDate 
                },
            },
        },
        {
            $group: {
                _id: {
                    $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
                },
                sales: { $sum: 1 },
                revenue: { $sum: "$totalAmount" }
            }
        },
        {
            $sort: { _id: 1 } // Sort by date ascending
        }        
    ]);
   
    /*  Example output format:
    [
      {
        _id: "2023-10-01",
        sales: 5,
        revenue: 250
      }  
    ]
    */


    const dateArray = generateDateArray(startDate, endDate);
    //console.log(dateArray);

    return dateArray.map(date => {
        const foundData = dailySalesData.find(item => item._id === date);

        return {
            name: date,
            sales: foundData ? foundData.sales : 0,
            revenue: foundData ? foundData.revenue : 0
        }
    })
   } catch (error) {
     throw error;
   }

}

function generateDateArray(startData, endDate) {
    const dates = [];
    let currentDate = new Date(startData);

    while (currentDate <= endDate) {
        dates.push(currentDate.toISOString().split('T')[0]);
        currentDate.setDate(currentDate.getDate() + 1);
    }

    return dates;

}