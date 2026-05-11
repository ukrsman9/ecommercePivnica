import React, {useEffect} from 'react'
import CategoryItem  from "../components/CategoryItem.jsx"
import { useProductStore } from "../stores/useProductStore";
import FeaturedProducts from "../components/FeaturedProducts";

const categories = [
	{ href: "/IPA", name: "IPA", imageUrl: "../public/logos/ipa.jpg" },
	{ href: "/Crna ovca", name: "Crna ovca", imageUrl: "../public/logos/crna ovca.png" },
	{ href: "/Dogma", name: "Dogma", imageUrl: "../public/logos/dogma.png" },
	{ href: "/Hog", name: "Hog", imageUrl: "../public/logos/Hog.jpg" },
	{ href: "/Crow Brewery", name: "Crow Brewery", imageUrl: "../public/logos/crow Brewery.jpg" },
	{ href: "/Kabinet", name: "Kabinet", imageUrl: "../public/logos/kabinet.png" },
	{ href: "/Mehanika Brewer", name: "Mehanika Brewer", imageUrl: "../public/logos/Mehanika Brewery.jpg" },
];

const HomePage = () => {
    const { fetchFeaturedProducts, products, isLoading } = useProductStore();

	useEffect(() => {
		fetchFeaturedProducts();
	}, [fetchFeaturedProducts]);

  return (
    <div className='relative min-h-screen text-white overflow-hidden'>
			<div className='relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16'>
				<h1 className='text-center text-5xl sm:text-6xl font-bold text-emerald-400 mb-4'>
					Izaberite kategoriju 
				</h1>
				<p className='text-center text-xl text-gray-300 mb-12'>
					Najpopularniji brendovi kraft piva
				</p>

				<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
					{categories.map((category) => (
						<CategoryItem 
            category={category} 
            key={category.name} />
					))}
				</div>

				{/*{!isLoading && products.length > 0 && <FeaturedProducts featuredProducts={products} />} */}
			</div>
		</div>
  )
}

export default HomePage