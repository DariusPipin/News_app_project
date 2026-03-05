import { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { tempOfflineData } from '../components/AADATA';

interface news_block {
    simplified: {
        id: string,
        title: string,
        image: string | null,
        publish_date: string,
        url: string,
        text: string,
        summary: string
    }[]
}

interface NewsContextValue {
    apiData: news_block | undefined;
}

const NewsStateContext = createContext<NewsContextValue | undefined>(undefined);


export const NewsStateProvider = ({ children }: {children: ReactNode}) => {
    const [ apiData, setApiData ] = useState<news_block>();

    const fetchData = async () => {
        const myQuery = `
            query GetAllNews { 
                simplified {
                    text
                    summary
                    id
                    title
                    image
                    publish_date
                    url
                }
            }
            `;
        try {
            throw Error("Temporary mandatory error to not abuse api calls");

            const data = await fetch('http://10.0.2.2:8000/index.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        query: myQuery
                    })
                });
                
            const json = await data.json();

            setApiData(json?.data)
        } catch(error) {
            if (error instanceof Error) {
                // console.log(error);
            }

            setApiData(tempOfflineData)
            console.log("Rerendered")
        }     
    }

    useEffect(() => {
        fetchData();
    }, [])


  const value = {
    apiData
  };

  return (
    <NewsStateContext.Provider value={value}>
      {children}
    </NewsStateContext.Provider>
  );
};

export const useNewsState = () => {
  const context = useContext(NewsStateContext);
  console.log('Rendered context')
  if (!context) {
    throw new Error('useNewsState must be used within a NewsStateProvider');
  }
  return context;
};