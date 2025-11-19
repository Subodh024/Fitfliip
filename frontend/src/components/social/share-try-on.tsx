import { useState } from "react";
import { Button } from "../ui/button";
import { SOCIAL_PLATFORMS } from "../../lib/constants";
import { Share2, Copy, Check } from "lucide-react";

interface ShareTryOnProps {
  tryOnImageUrl: string;
  productName: string;
}

export function ShareTryOn({ tryOnImageUrl, productName }: ShareTryOnProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = `${window.location.origin}/shared-try-on?image=${encodeURIComponent(tryOnImageUrl)}&product=${encodeURIComponent(productName)}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = (platform: string) => {
    let shareLink = "";
    const text = `Check out how I look in this ${productName} on FitFlip!`;
    
    switch (platform) {
      case "Facebook":
        shareLink = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        break;
      case "Twitter":
        shareLink = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`;
        break;
      case "Pinterest":
        shareLink = `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(shareUrl)}&media=${encodeURIComponent(tryOnImageUrl)}&description=${encodeURIComponent(text)}`;
        break;
      case "Instagram":
        // Instagram doesn't support direct sharing via URL
        alert("To share on Instagram, please download the image and upload it to your Instagram account.");
        return;
      default:
        return;
    }
    
    window.open(shareLink, "_blank");
  };

  return (
    <div className="p-4 bg-white dark:bg-neutral-800 rounded-lg shadow-sm">
      <div className="flex items-center mb-4">
        <Share2 className="w-5 h-5 mr-2" />
        <h3 className="font-medium">Share Your Look</h3>
      </div>
      
      <div className="grid grid-cols-4 gap-2 mb-4">
        {SOCIAL_PLATFORMS.slice(0, 4).map((platform) => (
          <Button
            key={platform}
            variant="outline"
            size="sm"
            onClick={() => handleShare(platform)}
            className="flex flex-col items-center py-3"
          >
            <span className="text-xs mt-1">{platform}</span>
          </Button>
        ))}
      </div>
      
      <div className="flex items-center">
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopyLink}
          className="flex items-center w-full"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 mr-2" />
              <span>Copy Link</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}