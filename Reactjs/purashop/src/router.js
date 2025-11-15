import { Route, Routes, useLocation } from "react-router-dom";
import HomePage from "./pages/users/homePage";
import { admin_path, ROUTERS } from "./utils/router";
import MasterLayout from "./pages/users/theme/masterLayout";
import ProfilePage from "./pages/users/profilePage";
import ProductsPage from "./pages/users/productsPage";
import ProductDetailPage from "pages/users/productDetailPage";
import ShoppingCartPage from "pages/users/shoppingCartPage";
import CheckoutPage from "pages/users/checkoutPage";
import Login from "pages/admin/login";
import Register from "pages/admin/signup";

import MasterAdminLayout from "pages/admin/theme/masterAdminLayout";
import AdminDashboard from "pages/admin/dashboard";
import Products from "pages/admin/products";
import ChangePassword from "pages/admin/changepassword";
import ForgotPassword from "pages/admin/forgotpassword";
import AdminOrderPage from "pages/admin/orders";
import AdminCartPage from "pages/admin/carts";
import AdminUserPage from "pages/admin/users";
import AdminCategoriesPage from "pages/admin/categories";
// import productDetailPage from "./pages/users/productDetailPage";


const renderUserRouter = () => {
    const userRouters = [{
        path: ROUTERS.USER.HOME,    
        component: <HomePage/>,
    },
    {
        path: ROUTERS.USER.PROFILE,    
        component: <ProfilePage/>,
    },
        
    {
        path: ROUTERS.USER.PRODUCTS,    
        component: <ProductsPage/>,
    },
     {
        path: ROUTERS.USER.PRODUCT,    
        component: <ProductDetailPage/>,
    },
   {
        path: ROUTERS.USER.SHOPPING_CART,    
        component: <ShoppingCartPage/>,
    },
     {
        path: ROUTERS.USER.CHECKOUT,    
        component: <CheckoutPage/>,
    },
     {
        path: ROUTERS.USER.LOGIN,    
        component: <loginPage/>,
    },
    {
        path: ROUTERS.USER.ORDER,    
        component: <AdminOrderPage/>,
    },
     {
        path: ROUTERS.USER.CART,    
        component: <AdminCartPage/>,
    },
    ]
   

    return (
        <MasterLayout>
        <Routes>
            {
                userRouters.map((item, key) => (
                    <Route key={key} path={item.path} element={item.component} />
                ))}

        </Routes>
        </MasterLayout>
    )
}

const renderAdminRouter = () => {
         const adminRouters = [{
        path: ROUTERS.ADMIN.LOGIN,    
        component: <Login/>,
    },
       {
        path: ROUTERS.ADMIN.SIGNUP,    
        component: <Register/>,
    },
        {
        path: ROUTERS.ADMIN.DASHBOARD,    
        component: <AdminDashboard/>,
    },
       {
        path: ROUTERS.ADMIN.PRODUCTS,    
        component: <Products/>,
    },
     {
        path: ROUTERS.ADMIN.CHANGE_PASSWORD,    
        component: <ChangePassword/>,
    },
         {
        path: ROUTERS.ADMIN.FORGOT_PASSWORD,    
        component: <ForgotPassword/>,
    },

    {
        path: ROUTERS.ADMIN.ORDER,    
        component: <AdminOrderPage/>,
    },
         {
        path: ROUTERS.ADMIN.CART,    
        component: <AdminCartPage/>,
    },
      {
        path: ROUTERS.ADMIN.USER,    
        component: <AdminUserPage/>,
    },
     {
        path: ROUTERS.ADMIN.CATEGORY,    
        component: <AdminCategoriesPage/>,
    },

    ]


    return (
        <MasterAdminLayout>
        <Routes>
            {
                adminRouters.map((item, key) => (
                    <Route key={key} path={item.path} element={item.component} />
                ))}

        </Routes>
        </MasterAdminLayout>
    )
}
const RouterCustom = () => {
    const location = useLocation();
    const isAdminRouters=location.pathname.startsWith(admin_path);
    return isAdminRouters ? renderAdminRouter() : renderUserRouter();
};

export default RouterCustom;