import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import categoriesRouter from "./categories";
import productsRouter from "./products";
import reviewsRouter from "./reviews";
import cartRouter from "./cart";
import addressesRouter from "./addresses";
import ordersRouter from "./orders";
import paymentsRouter from "./payments";
import wishlistRouter from "./wishlist";
import bannersRouter from "./banners";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(categoriesRouter);
router.use(productsRouter);
router.use(reviewsRouter);
router.use(cartRouter);
router.use(addressesRouter);
router.use(ordersRouter);
router.use(paymentsRouter);
router.use(wishlistRouter);
router.use(bannersRouter);
router.use(adminRouter);

export default router;
