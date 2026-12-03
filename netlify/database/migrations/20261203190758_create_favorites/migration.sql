CREATE TABLE "favorites" (
	"visitor_id" uuid,
	"destination_id" text,
	CONSTRAINT "favorites_pkey" PRIMARY KEY("visitor_id","destination_id")
);
