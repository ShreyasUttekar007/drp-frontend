import React, { useEffect, useState } from "react";
import localforage from "localforage";
import axios from "axios";
import "../css/publicFeed.css";

const API_URL = process.env.REACT_APP_API_URL;

const getAvatar = (name) =>
  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
    name || "User"
  )}&backgroundColor=b01a8e,fff4e1`;

const isImage = (url) => /\.(jpe?g|png|gif|bmp|webp)$/i.test(url);
const isVideo = (url) => /\.(mp4|mov|avi|webm|mkv)$/i.test(url);

// const COMMENTS_PER_PAGE = 3;

const PublicFeed = () => {
  const [entries, setEntries] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [likesMap, setLikesMap] = useState({});
  const [userLiked, setUserLiked] = useState({});
  // const [commentMap, setCommentMap] = useState({});
  // const [newComment, setNewComment] = useState({});
  // const [commentPage, setCommentPage] = useState({});
  const [userName, setUserName] = useState("Anonymous");
  const [showPrompt, setShowPrompt] = useState(false);

  // Fetch user name from localforage
  useEffect(() => {
    localforage.getItem("name").then((n) => setUserName(n || "Anonymous"));
  }, []);

  // Fetch entries on mount and whenever userName changes
  useEffect(() => {
    const fetchEntries = async () => {
      setLoading(true);
      setErr("");
      try {
        const res = await axios.get(
          `${API_URL}/digital/digitalcontent/approved`
        );
        const data = res.data.entries || [];

        const likes = {};
        const liked = {};
        const comments = {};
        const initPages = {};

        data.forEach((entry) => {
          let likeArr = Array.isArray(entry.likes) ? entry.likes : [];
          likes[entry._id] = likeArr.length;
          liked[entry._id] = likeArr.includes(userName);
          comments[entry._id] = Array.isArray(entry.comments)
            ? entry.comments
            : [];
          initPages[entry._id] = 1;
        });

        setEntries(data);
        setLikesMap(likes);
        setUserLiked(liked);
        // setCommentMap(comments);
        // setCommentPage(initPages);
      } catch (error) {
        setErr("Could not fetch public digital content.");
      }
      setLoading(false);
    };
    fetchEntries();
    // eslint-disable-next-line
  }, [userName]);

  // Like toggle
  const handleLike = async (entryId) => {
    if (userName === "Anonymous") {
      setShowPrompt(true);
      return;
    }
    const liked = userLiked[entryId];
    try {
      await axios.put(`${API_URL}/digital/digitalcontent/update/${entryId}`, {
        likeUser: userName,
        likeAction: liked ? "unlike" : "like",
      });
      setUserLiked((prev) => ({ ...prev, [entryId]: !liked }));
      setLikesMap((prev) => ({
        ...prev,
        [entryId]: (prev[entryId] || 0) + (liked ? -1 : 1),
      }));
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  // Comment submit
  // const handleCommentSubmit = async (entryId) => {
  //   if (userName === "Anonymous") {
  //     setShowPrompt(true);
  //     return;
  //   }
  //   const text = newComment[entryId]?.trim();
  //   if (!text) return;

  //   const commentObj = {
  //     name: userName,
  //     text,
  //     postedAt: new Date(),
  //   };
  //   try {
  //     await axios.put(`${API_URL}/digital/digitalcontent/update/${entryId}`, {
  //       comment: commentObj,
  //     });
  //     setCommentMap((prev) => ({
  //       ...prev,
  //       [entryId]: [...(prev[entryId] || []), commentObj],
  //     }));
  //     setNewComment((prev) => ({ ...prev, [entryId]: "" }));
  //   } catch (err) {
  //     console.error("Comment error:", err);
  //   }
  // };

  // Infinite scroll for comments (show N at a time)
  // const handleShowMore = (entryId) => {
  //   setCommentPage((prev) => ({
  //     ...prev,
  //     [entryId]: (prev[entryId] || 1) + 1,
  //   }));
  // };

  // Flatten multimedia per user into posts
  const flatPosts = [];
  for (let entry of entries) {
    const name = entry.name || `User ${entry.phoneNumber?.slice(-4) || ""}`;
    const avatar =
      entry.userPhoto?.length > 6 ? entry.userPhoto : getAvatar(name);
    ["photography", "reels", "shortFilms"].forEach((type) => {
      if (entry[type]) {
        flatPosts.push({
          _id: entry._id + type,
          entryId: entry._id,
          name,
          avatar,
          media: entry[type],
          type,
          caption: entry.caption || "",
        });
      }
    });
  }

  // Prompt modal
  const renderPrompt = () => (
    <div className="join-prompt-overlay" onClick={() => setShowPrompt(false)}>
      <div className="join-prompt-modal" onClick={(e) => e.stopPropagation()}>
        <div className="join-prompt-msg">
          To like or comment, please Join the&nbsp;
          <a
            href="/"
            className="ambassador-link"
            onClick={() => setShowPrompt(false)}
          >
            <strong>Ambassador</strong> Program
          </a>
        </div>
        <button
          className="join-prompt-close"
          onClick={() => setShowPrompt(false)}
        >
          Close
        </button>
      </div>
    </div>
  );

  return (
    <div className="public-feed-wrapper">
      {showPrompt && renderPrompt()}
      <h2 className="public-feed-title">Featured Content</h2>
      {loading ? (
        <div className="pf-msg">Loading...</div>
      ) : err ? (
        <div className="pf-msg pf-error">{err}</div>
      ) : flatPosts.length === 0 ? (
        <div className="pf-msg">No uploads found.</div>
      ) : (
        <div className="public-feed-list">
          {flatPosts.map((post) => {
            // const commentsArr = commentMap[post.entryId] || [];
            // const page = commentPage[post.entryId] || 1;
            // const showCount = Math.min(
            //   page * COMMENTS_PER_PAGE,
            //   commentsArr.length
            // );
            return (
              <div className="public-feed-card" key={post._id}>
                <div className="pf-user-header">
                  <img
                    src={post.avatar}
                    alt="User"
                    className="pf-user-avatar"
                  />
                  <div className="pf-username">{post.name}</div>
                </div>
                {post.caption && (
                  <div className="pf-caption">{post.caption}</div>
                )}
                <div className="public-feed-media">
                  {isImage(post.media) ? (
                    <img src={post.media} alt={post.type} />
                  ) : isVideo(post.media) ? (
                    <video src={post.media} muted controls />
                  ) : null}
                </div>

                <div className="pf-interactions">
                  <button
                    onClick={() => handleLike(post.entryId)}
                    className={`pf-like-btn${
                      userLiked[post.entryId] ? " liked" : ""
                    }`}
                  >
                    <span
                      className="like-thumb"
                      role="img"
                      aria-label="thumbs up"
                    >
                      👍
                    </span>
                    <span style={{ marginLeft: 7, fontWeight: 700 }}>
                      {likesMap[post.entryId] || 0}
                    </span>
                    <span className="like-text">
                      {userLiked[post.entryId] ? "Liked" : "Like"}
                    </span>
                  </button>
                </div>

                {/* <div className="pf-comments">
                  {commentsArr.slice(0, showCount).map((cmt, i) => (
                    <div key={i} className="pf-comment">
                      <strong>{cmt.name}</strong>: {cmt.text}
                    </div>
                  ))}
                  {commentsArr.length > showCount && (
                    <button
                      className="pf-show-more"
                      onClick={() => handleShowMore(post.entryId)}
                    >
                      Show more comments
                    </button>
                  )}
                </div> */}

                {/* <div className="pf-comment-box">
                  <input
                    type="text"
                    placeholder="Add a comment..."
                    value={newComment[post.entryId] || ""}
                    maxLength={300}
                    onChange={(e) =>
                      setNewComment({
                        ...newComment,
                        [post.entryId]: e.target.value,
                      })
                    }
                  />
                  <button onClick={() => handleCommentSubmit(post.entryId)}>
                    Comment
                  </button>
                </div> */}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PublicFeed;
