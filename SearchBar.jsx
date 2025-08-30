import React, { useState, useRef, useEffect } from "react";
import { MapPinIcon, MagnifyingGlassIcon } from "@heroicons/react/24/solid";
import { useLoc } from "../context/LocationContext";

// Popular services
const popularSearches = [
  "Salon Services",
  "Therapy",
  "Yoga",
  "Nutrition",
  "Coaching",
  "Fitness Training",
  "Ayurveda",
  "Mental Wellness",
];

// Popular localities
const popularLocalities = [
  "Delhi",
  "Mumbai",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Kolkata",
];

function SearchBar() {
  const [query, setQuery] = useState("");
  const [filtered, setFiltered] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showLocDropdown, setShowLocDropdown] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  const containerRef = useRef(null);
  const { location, setLocation } = useLoc();

  // Load recent searches from localStorage on initial render and window resize
  useEffect(() => {
    const loadRecentSearches = () => {
      try {
        const storedSearches = localStorage.getItem("recentSearches");
        if (storedSearches) {
          setRecentSearches(JSON.parse(storedSearches));
        }
      } catch (error) {
        console.error("Failed to load recent searches from localStorage", error);
      }
    };

    loadRecentSearches();

    const handleResize = () => {
      setWindowWidth(window.innerWidth);
      // Reload searches when the window crosses a mobile/desktop breakpoint (e.g., md: 768px)
      if (
        (windowWidth < 768 && window.innerWidth >= 768) ||
        (windowWidth >= 768 && window.innerWidth < 768)
      ) {
        loadRecentSearches();
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [windowWidth]);

  // Save recent searches to localStorage whenever the state changes
  useEffect(() => {
    try {
      localStorage.setItem("recentSearches", JSON.stringify(recentSearches));
    } catch (error) {
      console.error("Failed to save recent searches to localStorage", error);
    }
  }, [recentSearches]);

  // Handle service search typing
  const handleChange = (e) => {
    const input = e.target.value;
    setQuery(input);
    if (input.length > 0) {
      const matches = popularSearches.filter((service) =>
        service.toLowerCase().includes(input.toLowerCase())
      );
      setFiltered(matches);
    } else {
      setFiltered([]);
    }
  };

  // Handle service select
  const handleSelect = (value) => {
    setQuery(value);
    setFiltered([]);
    setShowDropdown(false);
    setRecentSearches((prev) => {
      const updated = [value, ...prev.filter((item) => item !== value)];
      return updated.slice(0, 5);
    });
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
        setShowLocDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Auto-detect current location
  const detectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();
          const city =
            data.address.city ||
            data.address.town ||
            data.address.village ||
            "Unknown";
          const country = data.address.country || "";
          setLocation({ city, country, lat: latitude, lon: longitude });
        } catch (err) {
          console.error("Location fetch error:", err);
        }
      });
    }
  };

  // Select popular locality
  const handleLocalitySelect = (loc) => {
    setLocation({ city: loc, country: "India" });
    setShowDropdown(false);
    setShowLocDropdown(false);
  };

  return (
    <div className="w-full flex justify-center px-4 sm:px-6 md:px-8 py-4">
      <div
        ref={containerRef}
        className="relative bg-white shadow-lg flex flex-col md:flex-row items-stretch w-full max-w-[921px] p-3 md:p-0 gap-2 md:gap-0"
        style={{
          borderBottomLeftRadius: "0px",
          borderBottomRightRadius: "0px",
          borderTopLeftRadius: "20px",
          borderTopRightRadius: "20px",
        }}
      >
        {/* Mobile view */}
        <div className="flex flex-col md:hidden w-full gap-2 p-2">
          {/* Location div for mobile */}
          <div
            className="flex items-center px-4 py-3 gap-2 self-stretch rounded-[10px] border border-[#C0C0C0] bg-white"
            onClick={() => setShowLocDropdown((prev) => !prev)}
          >
            <MapPinIcon className="w-5 h-5 text-[#484848] cursor-pointer" />
            <span className="text-[16px] font-normal text-[#484848] font-montserrat cursor-pointer">
              {location.city !== "Unknown"
                ? location.city +
                  (location.country ? `, ${location.country}` : "")
                : "Search Location"}
            </span>
          </div>
          {/* Search Services div for mobile */}
          <div
            className="flex items-center px-4 py-3 gap-2 self-stretch rounded-[10px] border border-[#C0C0C0] bg-white"
            onClick={() => setShowDropdown((prev) => !prev)}
          >
            <MagnifyingGlassIcon className="w-5 h-5 text-[#484848] font-montserrat" />
            <span className="text-[16px] font-normal text-[#484848] font-montserrat cursor-pointer">
              Search Services
            </span>
          </div>
        </div>

        {/* Desktop view */}
        <div className="hidden md:flex items-center w-full h-[62px]">
          {/* Location Section */}
          <div
            className="flex items-center w-full md:w-[30%] lg:w-[265px] xl:w-[280px] 2xl:w-[300px] gap-2 px-4 py-3 border-r border-gray-300 cursor-pointer"
            onClick={() => {
              setShowLocDropdown((prev) => !prev);
            }}
          >
            <MapPinIcon className="w-5 h-5 text-[#2D2D2D]" />
            <span className="text-sm font-normal text-[#2D2D2D] font-montserrat truncate">
              {location.city !== "Unknown"
                ? location.city +
                  (location.country ? `, ${location.country}` : "")
                : "Select Location"}
            </span>
          </div>

          {/* Service Search */}
          <div className="flex items-center w-full md:w-[70%] lg:w-[calc(100%-265px)] xl:w-[calc(100%-280px)] 2xl:w-[calc(100%-300px)] px-4 py-3">
            <MagnifyingGlassIcon className="w-5 h-5 text-[#2D2D2D] font-montserrat mr-2" />
            <input
              type="text"
              value={query}
              onChange={handleChange}
              onFocus={() => {
                setShowDropdown(true);
              }}
              placeholder="Search services..."
              className="flex-grow outline-none bg-transparent text-base font-montserrat text-[#2D2D2D] w-full"
            />
          </div>
        </div>

        {/* Dropdown for location */}
        {showLocDropdown && (
          <div
            className="absolute top-full left-0 mt-1 w-full md:w-[30%] lg:w-[265px] xl:w-[280px] 2xl:w-[300px] h-[342px] p-4 bg-white shadow-lg z-50"
            style={{
              borderRadius: "0 0 20px 20px",
              boxShadow: "0 4px 14.6px 0 rgba(0, 0, 0, 0.10)",
            }}
          >
            <button
              onClick={detectLocation}
              className="w-full text-left py-3 px-2 text-base text-[#2D2D2D] font-montserrat hover:bg-[#FEE5C5] rounded"
            >
              Auto Detect Location
            </button>
            <div className="mt-2">
              <h4 className="text-[#2D2D2D] font-montserrat text-base mb-1">
                Popular Localities
              </h4>
              {popularLocalities.map((loc, idx) => (
                <div
                  key={idx}
                  onClick={() => handleLocalitySelect(loc)}
                  className="cursor-pointer px-2 py-2 text-[#2D2D2D] font-montserrat hover:bg-[#FEE5C5] rounded"
                >
                  {loc}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Service Search Dropdown */}
        {showDropdown && (
          <div
            className="absolute top-full left-0 md:left-[calc(30%+1px)] lg:left-[calc(265px+1px)] xl:left-[calc(280px+1px)] 2xl:left-[calc(300px+1px)] mt-1 w-full md:w-[calc(70%-1px)] lg:w-[calc(100%-265px-1px)] xl:w-[calc(100%-280px-1px)] 2xl:w-[calc(100%-300px-1px)] h-[342px] p-4 bg-white overflow-y-auto z-50"
            style={{
              borderBottomRightRadius: "20px",
              borderBottomLeftRadius: "20px",
              boxShadow: "0 4px 9.5px 0 rgba(0,0,0,0.15)",
            }}
          >
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <div className="mb-4">
                <h4 className="text-[#2D2D2D] font-montserrat text-[16px] mb-2">
                  Recent Searches
                </h4>
                <div className="flex flex-col gap-2">
                  {recentSearches.map((item, idx) => (
                    <span
                      key={idx}
                      onClick={() => handleSelect(item)}
                      className="px-3 py-2 text-[16px] font-montserrat cursor-pointer hover:bg-[#FEE5C5] rounded"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {/* Popular Searches */}
            <div>
              <h4 className="text-[#2D2D2D] font-montserrat text-[16px] mb-2">
                Popular Searches
              </h4>
              <div className="flex flex-wrap gap-2">
                {(filtered.length > 0 ? filtered : popularSearches).map(
                  (item, idx) => (
                    <span
                      key={idx}
                      onClick={() => handleSelect(item)}
                      className="px-3 py-2 bg-white font-montserrat border border-black rounded-[10px] text-[16px] cursor-pointer hover:bg-[#FEE5C5]"
                    >
                      {item}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SearchBar;