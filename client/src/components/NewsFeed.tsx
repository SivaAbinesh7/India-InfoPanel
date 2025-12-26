import { useNews } from "@/hooks/use-weather";
import { ExternalLink, Calendar, Newspaper, Loader2, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

interface NewsFeedProps {
  city: string;
}

export function NewsFeed({ city }: NewsFeedProps) {
  const { data: news, isLoading, error } = useNews(city);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 w-full bg-muted/50 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (error || !news) {
    return (
      <div className="p-8 text-center bg-muted/30 rounded-3xl border border-dashed border-border">
        <AlertCircle className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
        <h3 className="font-semibold text-lg">Unable to load news</h3>
        <p className="text-muted-foreground">Check your connection or try a different city.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold font-display flex items-center">
          <Newspaper className="h-5 w-5 mr-2 text-accent" />
          Trending in {news.city || "India"}
        </h3>
        <span className="text-xs font-semibold px-2 py-1 rounded-full bg-accent/10 text-accent uppercase tracking-wide">
          Live Updates
        </span>
      </div>

      <div className="space-y-4">
        {news.articles.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground bg-white rounded-2xl border border-border/50">
            No specific news found for this location.
          </div>
        ) : (
          news.articles.map((article, index) => (
            <motion.article
              key={article.url}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="group bg-white rounded-2xl p-5 shadow-sm border border-border/50 hover:shadow-md hover:border-primary/20 transition-all duration-300"
            >
              <div className="flex gap-4">
                {article.imageUrl && (
                  <div className="hidden sm:block shrink-0">
                    <img 
                      src={article.imageUrl} 
                      alt={article.title}
                      className="h-24 w-32 object-cover rounded-xl bg-muted"
                      onError={(e) => {
                        // Fallback if image fails
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                )}
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-primary bg-primary/5 px-2 py-0.5 rounded-full truncate max-w-[150px]">
                      {article.source}
                    </span>
                    <div className="flex items-center text-xs text-muted-foreground shrink-0 ml-2">
                      <Calendar className="h-3 w-3 mr-1" />
                      {format(new Date(article.publishedAt), "MMM d, h:mm a")}
                    </div>
                  </div>
                  
                  <h4 className="text-base font-bold text-foreground leading-snug mb-2 group-hover:text-primary transition-colors line-clamp-2">
                    {article.title}
                  </h4>
                  
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors mt-1"
                  >
                    Read full story
                    <ExternalLink className="h-3 w-3 ml-1" />
                  </a>
                </div>
              </div>
            </motion.article>
          ))
        )}
      </div>
      
      <div className="text-center pt-4">
        <p className="text-xs text-muted-foreground">
          News provided by NewsAPI.org
        </p>
      </div>
    </div>
  );
}
