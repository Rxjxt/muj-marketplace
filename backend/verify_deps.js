try {
    console.log("Checking express...");
    require("express");
    console.log("express ok");

    console.log("Checking dotenv...");
    require("dotenv");
    console.log("dotenv ok");

    console.log("Checking cors...");
    require("cors");
    console.log("cors ok");

    console.log("Checking mongoose...");
    require("mongoose");
    console.log("mongoose ok");

    console.log("Checking routes...");
    require("./routes/authRoutes");
    console.log("authRoutes ok");

    require("./routes/productRoutes");
    console.log("productRoutes ok");

} catch (e) {
    console.error("ERROR DETECTED:");
    console.error(e.message);
    console.error(e.code);
}
