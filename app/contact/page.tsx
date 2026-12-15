

export default function Contact() {
    return (
        <div className="flex flex-col flex-1 items-center justify-center font-sans dark:bg-black">
            <main className="flex w-full max-w-3xl flex-col items-center justify-start p-20 bg-white dark:bg-black sm:items-start">
                <h1 className="text-3xl font-bold text-center mb-8">Contact Us</h1>
                <p className="text-lg text-center mb-4">
                    Have questions or feedback? We'd love to hear from you!
                </p>
                <form className="w-full max-w-xl">
                    <div className="mb-4">
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Name
                        </label>
                        <input
                            type="text"
                            id="name"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-black dark:border-gray-600 dark:text-gray-300"
                            placeholder="Your name"
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-black dark:border-gray-600 dark:text-gray-300"
                            placeholder="Your email"
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="message" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Message
                        </label>
                        <textarea
                            id="message"
                            rows={4}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-black dark:border-gray-600 dark:text-gray-300"
                            placeholder="Your message"
                        />
                    </div>
                    <button
                        type="submit"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-offset-white focus:ring-blue sm:text-sm"
                    >
                        Send Message
                    </button>
                </form>
            </main>
        </div>
    );
}