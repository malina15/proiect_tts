// Package database — user-photo-db.go
// Stores and retrieves the profile photo path for each user.
// Photos are saved on disk under /tmp/media/<userId>/; only the relative path is kept in the DB.
package database

import (
	"database/sql"
	"errors"
)

// SetUserPhotoPath upserts the profile photo path for user. Overwrites any previously stored path.
func (db *appdbimpl) SetUserPhotoPath(user User, photoPath string) error {
	// INSERT OR REPLACE acts as an upsert because id_user is the primary key.
	_, err := db.c.Exec("INSERT OR REPLACE INTO user_photos (id_user, photo_path) VALUES (?,?)", user.IdUser, photoPath)
	return err
}

// GetUserPhotoPath returns the stored profile photo path. Returns ErrUserPhotoNotFound if the user has no photo yet.
func (db *appdbimpl) GetUserPhotoPath(user User) (string, error) {
	var path string
	err := db.c.QueryRow("SELECT photo_path FROM user_photos WHERE id_user = ?", user.IdUser).Scan(&path)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return "", ErrUserPhotoNotFound
		}
		return "", err
	}
	return path, nil
}
