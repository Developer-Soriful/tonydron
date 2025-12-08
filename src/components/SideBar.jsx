import { NavLink, useNavigate } from "react-router"
import { menus_data } from "../constans"
import { images } from "../constans/images"
import { useAuth } from "../../context/AuthProvider";
import { toast } from "react-toastify";

const SideBar = () => {
    const { logout } = useAuth();
    const navigate = useNavigate()
    // this is for handle logout 
    const handleLogout = () => {
        toast.warn(
            <div>
                <p className="font-medium mb-2">Are you sure you want to logout?</p>
                <div className="flex gap-2">
                    <button
                        onClick={() => {
                            toast.dismiss();
                            performLogout();
                        }}
                        className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                    >
                        Confirm
                    </button>
                    <button
                        onClick={() => toast.dismiss()}
                        className="bg-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-400"
                    >
                        Cancel
                    </button>
                </div>
            </div>,
            {
                position: "top-center",
                autoClose: false,
                closeOnClick: false,
                draggable: false,
                closeButton: false,
            }
        );
    };

    const performLogout = async () => {
        const res = await logout();
        console.log(res)
        // Navigate to login after logout completes
        navigate('/login');
    };
    return (
        <div className="h-screen bg-[#333C4A] flex flex-col justify-between py-4">
            {/* this is for side bar icon and menus */}
            <div className="flex flex-col gap-[32px]">
                {/* this is for side bar icons */}
                <div className="flex gap-3 items-center  px-6">
                    <div className="w-10 h-10 bg-black rounded-full p-2">
                        <img src={images.sidebar_icon} alt="" />
                    </div>
                    <p className="side_icon_text text-[15.3px] whitespace-nowrap">Safe Rader Admin</p>
                </div>
                {/* this is for menus */}
                <div className="flex flex-col  gap-3">
                    {
                        menus_data.map(data => {
                            return (
                                <NavLink
                                    to={data.path}
                                    key={data.id}
                                    className={({ isActive }) =>
                                        `flex gap-3 items-center py-3 px-6 hover:bg-[#474f5c] hover:border-l-[3px] hover:border-white transition-all ${isActive
                                            ? "bg-[#474f5c] border-l-[3px] border-white"
                                            : ""
                                        }`
                                    }
                                >
                                    <div>
                                        <img src={data.icon} alt={data.Title} />
                                    </div>
                                    <span className="side_icon_text w-full h-full">
                                        {data.Title}
                                    </span>
                                </NavLink>
                            )
                        })
                    }
                </div>
            </div>
            {/* this is for logout icon */}
            <div onClick={handleLogout} className="flex items-center gap-3 cursor-pointer py-3 hover:bg-[#474f5c] px-6 hover:border-l-[3px] hover:border-white">
                <button>
                    <img src={images.logout2} alt="" />
                </button>
                <p className="side_icon_text">Logout</p>
            </div>
        </div>
    )
}

export default SideBar